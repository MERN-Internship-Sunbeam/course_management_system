const express = require('express')
const db = require('../utils/db')
const {success, error} = require('../utils/apiResponse')
require('dotenv').config()
const {authenticate}=require('../auth.js')
const router = express.Router()
//Course Management
router.get("/",authenticate,async(req,res,next)=>
{
    try {
        const[rows ]=await db.execute('SELECT * FROM Courses');
        if(rows)
            res.json(success(rows))
        else
            res.json(error("course not found!"));
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})
router.get("/:courseid",authenticate,async(req,res)=>
{   
    try {
        const sql='SELECT * FROM courses WHERE course_id=?'
        const[rows]=await db.execute(sql,[req.params.courseid]);
        if(rows[0])
            res.json(success(rows[0]))
        else
            res.json(error("course not Found"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})


router.post("/",authenticate,async(req,res)=>
{
    try {
        const sql='INSERT INTO courses (course_name, description, start_date,end_date,total_planned_hours,status) VALUES (?, ?, ?, ?, ?,?)';
        const {course_name, description, start_date,end_date,total_planned_hours,status}=req.body
        const[rows]=await db.execute(sql,[course_name, description, start_date,end_date,total_planned_hours,status]);
        if(rows.affectedRows===1)
            res.json(success({course_id:rows.insertId,course_name, description, start_date,end_date,total_planned_hours,status}))
        else
            res.json(error("course not saved"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})
router.put("/:courseid",authenticate,async(req,res)=>
{
    try {
        const sql = 'UPDATE courses SET course_name=?, description=?, start_date=?, end_date=?, total_planned_hours=? WHERE course_id=?';
        const {course_name, description, start_date,end_date,total_planned_hours}=req.body
        const[rows]=await db.execute(sql,[course_name, description, start_date,end_date,total_planned_hours,req.params.courseid]);
        if (rows.affectedRows > 0)
            res.json(success({count: rows.affectedRows}))
        else
             res.json(error("course not found!"));
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }

})



module.exports = router
