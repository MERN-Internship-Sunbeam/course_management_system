const express = require('express')
const db = require('../utils/db')
const {success, error} = require('../utils/apiResponse')

const router = express.Router()
//User Management
router.get("/",async(req,res)=>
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

router.get("/:userid",async(req,res)=>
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


router.post("/",async(req,res)=>
{
    try {
        const sql='INSERT INTO users (name, email, password, phone, designation, role,status) VALUES ( ?, ?, ?, ?, ?,?,?)';
        const {name,email,password,phone,designation,role,status}=req.body
        const[rows]=await db.execute(sql,[name,email,password,phone,designation,role,status]);
        if(rows.affectedRows===1)
            res.json(success({user_id:rows.insertId,name,email,password,phone,designation,role,status}))
        else
            res.json(error("user not saved"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})
router.put("/:userid",async(req,res)=>
{
    try {
        const sql = 'UPDATE users SET name=?, phone=?, designation=? WHERE user_id=?';
        const {name,phone,designation}=req.body
        const[rows]=await db.execute(sql,[name,phone,designation,req.params.userid]);
        if(rows)
            res.json(success({count: rows.affectedRows}))
        else
            res.json(error("user not Found"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }

})
router.patch("/:userid",async(req,res)=>{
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
router.delete("/:userid",async(req,res)=>{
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





