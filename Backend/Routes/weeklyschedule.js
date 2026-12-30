const express = require("express")
const db = require("../utils/db")
const {success, error} = require("../utils/apiresponce")
const { authenticate, authorize } = require("../middlewares/auth")
const router = express.Router()

// INSERT weekly schedule

router.post("/", authenticate,authorize("Admin"), async (req, res) => {

    try {

        const sql = `INSERT INTO weekly_schedules
        (course_id, module_id, start_date, end_date,
        working_days, sessions, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?)`

        const {
            course_id,
            module_id,
            start_date,
            end_date,
            working_days,
            sessions,
            created_by
        } = req.body

        const [result] = await db.execute(sql, [
            course_id,
            module_id,
            start_date,
            end_date,
            JSON.stringify(working_days),
            JSON.stringify(sessions),
            created_by
        ])

        if (result.affectedRows === 1) {

            res.json(success({
                weekly_schedule_id: result.insertId,
                course_id,
                module_id,
                start_date,
                end_date,
                working_days,
                sessions,
                created_by
            }))

        } else {

            res.json(error("Schedule not saved"))

        }

    } catch (err) {

        console.log(err.message)
        res.status(500).json(error("Internal server error"))

    }

})


// GET all weekly schedules

router.get("/", authenticate,authorize("Admin"), async (req, res) => {

    try {

        const sql = "SELECT * FROM weekly_schedules"

        const [rows] = await db.execute(sql)

        res.json(success(rows))

    } catch (err) {

        console.log(err.message)
        res.status(500).json(error("Internal server error"))

    }

})


// GET weekly schedule by ID

router.get("/:weekly_schedule_id", authenticate,authorize("Admin"), async (req, res) => {

    try {

        const sql = "SELECT * FROM weekly_schedules WHERE weekly_schedule_id = ?"

        const [rows] = await db.execute(sql, [
            req.params.weekly_schedule_id
        ])

        if (rows[0]) {

            res.json(success(rows[0]))

        } else {

            res.json(error("Schedule not found"))

        }

    } catch (err) {

        console.log(err.message)
        res.status(500).json(error("Internal server error"))

    }

})


// UPDATE weekly schedule

router.put("/:weekly_schedule_id", authenticate,authorize("Admin"), async (req, res) => {

    try {

        const sql = `UPDATE weekly_schedules SET
        course_id = ?,
        module_id = ?,
        start_date = ?,
        end_date = ?,
        working_days = ?,
        sessions = ?
        WHERE weekly_schedule_id = ?`

        const {
            course_id,
            module_id,
            start_date,
            end_date,
            working_days,
            sessions
        } = req.body

        const [result] = await db.execute(sql, [
            course_id,
            module_id,
            start_date,
            end_date,
            JSON.stringify(working_days),
            JSON.stringify(sessions),
            req.params.weekly_schedule_id
        ])

        if (result.affectedRows > 0) {

            res.json(success({
                count: result.affectedRows,
                message: "Schedule updated successfully"
            }))

        } else {

            res.json(error("Schedule not found"))

        }

    } catch (err) {

        console.log(err.message)
        res.status(500).json(error("Internal server error"))

    }

})


// DELETE weekly schedule

router.delete("/:weekly_schedule_id", authenticate,authorize("Admin"), async (req, res) => {
    try {
        const sql = "DELETE FROM weekly_schedules WHERE weekly_schedule_id=?"

        const [result] = await db.execute(
            sql,
            [req.params.weekly_schedule_id]
        )

        if (result.affectedRows === 1)
            res.json(success("Schedule deleted successfully"))
        else
            res.status(404).json(error("Schedule not found"))

    } catch (err) {
        console.error(err)

        if (err.code === "ER_ROW_IS_REFERENCED_2")
            return res.status(409).json(
                error("Cannot delete weekly schedule because related records exist")
            )

        res.status(500).json(error(err.message))
    }
})
module.exports = router