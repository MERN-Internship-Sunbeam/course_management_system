<<<<<<< HEAD
const express = require("express");
const db = require("../utils/db");
const { success, error } = require("../utils/apiResponse");
require("dotenv").config();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { authenticate } = require("../auth.js");
const router = express.Router();
//User Management
router.post("/signin", async (req, res) => {
  const { email, password } = req.body;
  const sql = "SELECT * FROM users WHERE email=?";
  const [rows] = await db.execute(sql, [email]);
  if (rows.length == 0) {
    res.json(error("Invalid email or password"));
    return;
  }

  const user = rows[0];
  if (await bcrypt.compare(password, user.password)) {
    const token = jwt.sign(
      { id: user.user_id, role: user.role },
      process.env.JWT_SECRET,
    );
    res.json(
      success({ token, id: user.user_id, name: user.name, email: user.email }),
    );
  } else
    // if password doesn't match, return error
    res.json(error("Invalid email or password"));
});
router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM users");
    if (rows) res.json(success(rows));
    else res.json(error("user not Found"));
  } catch (err) {
    console.error(err);
    res.status(500).json(error("Internal server error"));
  }
});
=======
const express = require('express')
const db = require('../utils/db')
const {success, error} = require('../utils/apiResponse')
require('dotenv').config()
const jwt = require('jsonwebtoken')
const bcrypt=require('bcrypt')
const {authenticate,authorize}=require('../auth.js')
const router = express.Router()
//User Management

router.get("/",authenticate,authorize("Admin"),async(req,res)=>
{
    try {
        const[rows ]=await db.execute('SELECT * FROM users');
        if(rows)
            res.json(success(rows))
        else
            res.json(error("user not Found"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})

router.get("/:userid",authenticate,authorize("Admin"),async(req,res)=>
{   
    try {
        const sql='SELECT * FROM users WHERE user_id=?'
        const[rows]=await db.execute(sql,[req.params.userid]);
        if(rows[0])
            res.json(success(rows[0]))
        else
            res.json(error("user not Found"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})
>>>>>>> origin/main

router.get("/:userid", authenticate, async (req, res) => {
  try {
    const sql = "SELECT * FROM users WHERE user_id=?";
    const [rows] = await db.execute(sql, [req.params.userid]);
    if (rows[0]) res.json(success(rows[0]));
    else res.json(error("user not Found"));
  } catch (err) {
    console.error(err);
    res.status(500).json(error("Internal server error"));
  }
});

<<<<<<< HEAD
router.post("/", authenticate, async (req, res) => {
  try {
    const sql = `INSERT INTO users 
=======
router.post("/", authenticate,authorize("Admin"),async(req,res) => {
    try {
        const sql = `INSERT INTO users 
>>>>>>> origin/main
        (name, email, password, phone, designation, role, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`;

    const { name, email, password, phone, designation, role, status } =
      req.body;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const [rows] = await db.execute(sql, [
      name,
      email,
      hashedPassword,
      phone,
      designation,
      role,
      status,
    ]);

    if (rows.affectedRows === 1)
      res.json(success({ user_id: rows.insertId, name, email }));
    else res.json(error("User not saved"));
  } catch (err) {
    console.error(err);
    res.status(500).json(error("Internal server error"));
  }
});
router.put("/:userid", authenticate, async (req, res) => {
  try {
    const sql =
      "UPDATE users SET name=?, phone=?, designation=? WHERE user_id=?";
    const { name, phone, designation } = req.body;
    const [rows] = await db.execute(sql, [
      name,
      phone,
      designation,
      req.params.userid,
    ]);
    if (rows) res.json(success({ count: rows.affectedRows }));
    else res.json(error("user not Found"));
  } catch (err) {
    console.error(err);
    res.status(500).json(error("Internal server error"));
  }
});
router.patch("/:userid", authenticate, async (req, res) => {
  try {
    const sql = "UPDATE users SET status=? WHERE user_id=?";
    const { status } = req.body;
    const [rows] = await db.execute(sql, [status, req.params.userid]);
    if (rows) res.json(success({ count: rows.affectedRows }));
    else res.json(error("user not Found"));
  } catch (err) {
    console.error(err);
    res.status(500).json(error("Internal server error"));
  }
});
router.delete("/:userid", authenticate, async (req, res) => {
  try {
    const sql = "DELETE FROM users WHERE user_id=?";
    const [rows] = await db.execute(sql, [req.params.userid]);
    if (rows) res.json(success({ count: rows.affectedRows }));
    else res.json("user not deleted");
  } catch (err) {
    console.error(err);
    res.status(500).json(error("Internal server error"));
  }
});
<<<<<<< HEAD

module.exports = router;

//eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6IkFkbWluIiwiaWF0IjoxNzk4MzQ0MzI5fQ.68mo5mvQ7An6vlV4WwJPQ61WmceHodlBw8jOtq8lC58
=======
router.put("/:userid",authenticate,authorize("Admin"),async(req,res)=>
{
    try {
        const sql = 'UPDATE users SET name=?, phone=?, designation=?,role=? WHERE user_id=?';
        const {name,phone,designation,role}=req.body
        const[rows]=await db.execute(sql,[name,phone,designation,role,req.params.userid]);
        if(rows)
            res.json(success({count: rows.affectedRows}))
        else
            res.json(error("user not Found"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }

})
router.patch("/:userid",authenticate,authorize("Admin"),async(req,res)=>{
    try {
        const sql= 'UPDATE users SET status=? WHERE user_id=?';
        const {status}=req.body
        const[rows]=await db.execute(sql,[status,req.params.userid])
        if(rows)
            res.json(success({count: rows.affectedRows}))
        else
            res.json(error("user not Found"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }


})
router.delete("/:userid",authenticate,authorize("Admin"),async(req,res)=>{
    try {
        const sql = 'DELETE FROM users WHERE user_id=?';
        const [rows] = await db.execute(sql, [req.params.userid]); 
        if(rows)
            res.json(success({count: rows.affectedRows}))
        else
            res.json("user not deleted")
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }

})


module.exports = router



//eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6IkFkbWluIiwiaWF0IjoxNzk4NTE4MTc1fQ.05DoGrcrKhCvqAgGGBZKbwSSMX6VUZDLfvs62mV9cU4
>>>>>>> origin/main
