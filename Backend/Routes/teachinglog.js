const express = require("express")
const db = require("../utils/db")
const {success,error} = require("../utils/apiresponce")
const { authenticate } = require("../Middlewares/auth");
const router = express.Router()

router.post("/", authenticate, async (req, res) => {
    try {
        const sql = `INSERT INTO teaching_logs
        (schedule_id, staff_id, topics_covered, actual_start_time,
        actual_end_time, hours_completed, remarks, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`

        const {
            schedule_id,
            staff_id,
            topics_covered,
            actual_start_time,
            actual_end_time,
            hours_completed,
            remarks
        } = req.body

        // Debugging lines
        console.log("Request body:", req.body)
        console.log("Schedule ID:", schedule_id)
        console.log("Staff ID:", staff_id)

        const status = "pending"

        const [result] = await db.execute(sql, [
            schedule_id,
            staff_id,
            topics_covered,
            actual_start_time,
            actual_end_time,
            hours_completed,
            remarks,
            status
        ])

        if (result.affectedRows === 1) {
            res.json(success({
                log_id: result.insertId,
                schedule_id,
                staff_id,
                topics_covered,
                actual_start_time,
                actual_end_time,
                hours_completed,
                remarks,
                status
            }))
        } else {
            res.json(error("Log not saved"))
        }

    } catch (err) {
        console.error(err)

        const duplicateDetails = `${err.sqlMessage || ""} ${err.message || ""}`
        if (
            err.code === "ER_DUP_ENTRY" &&
            duplicateDetails.includes("uq_schedule_staff_log")
        ) {
            const { schedule_id, staff_id } = req.body
            return res.status(409).json(error(
                `Teaching log already exists for schedule_id ${schedule_id} and staff_id ${staff_id}`
            ))
        }

        res.status(500).json(error(err.message))
    }
})

router.get("/", authenticate, async(req,res)=>{
    try{
        const sql = "select * from teaching_logs"

        const [rows] = await db.execute(sql)

        res.json(success(rows))

    }catch(err){
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})

router.get("/staff/:staff_id", authenticate, async(req,res)=>{
    try{
        const sql = "select * from teaching_logs where staff_id=?"

        const [rows] = await db.execute(sql,[req.params.staff_id])

        if(rows.length > 0)
            res.json(success(rows))
        else
            res.json(error("Teaching log not found"))

    }catch(err){
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})

router.get("/:log_id", authenticate, async(req,res)=>{
    try{
        const sql = "select * from teaching_logs where log_id=?"

        const [rows] = await db.execute(sql,[req.params.log_id])

        if(rows[0])
            res.json(success(rows[0]))
        else
            res.json(error("Teaching log not found"))

    }catch(err){
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})

module.exports = router