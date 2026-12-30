const express = require("express")
const db = require("../utils/db")
const { success, error } = require("../utils/apiresponce")
const { authenticate, authorize } = require("../middlewares/auth")
const router = express.Router()


// POST /logs/add
// Role: Staff

router.post("/add", 
    authenticate,
    authorize("Staff"),
    async (req, res) => {
        try {
            const {
                schedule_id,
                topics_covered,
                actual_start_time,
                actual_end_time,
                hours_completed,
                remarks
            } = req.body

            // Get staff ID from JWT token
            const staff_id = req.user.user_id ?? req.user.id
            if (staff_id == null) {
                return res.status(401).json(
                    error("Invalid token: staff ID is missing")
                )
            }

            const status = "pending"

            const sql = `
                INSERT INTO teaching_logs
                (
                    schedule_id,
                    staff_id,
                    topics_covered,
                    actual_start_time,
                    actual_end_time,
                    hours_completed,
                    remarks,
                    status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `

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
                return res.json(success({
                    message: "Teaching log submitted successfully",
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
            }

            res.json(error("Log not saved"))

        } catch (err) {
            console.error(err)

            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json(
                    error("Teaching log already exists")
                )
            }

            res.status(500).json(error(err.message))
        }
    }
)


// GET /logs/my
// Role: Staff
// Staff can see only their own teaching logs

router.get("/my",
    authenticate,
    authorize("Staff"),
    async (req, res) => {
        try {
            const staff_id = req.user.user_id ?? req.user.id
            if (staff_id == null) {
                return res.status(401).json(
                    error("Invalid token: staff ID is missing")
                )
            }

            const sql = `
                SELECT * FROM teaching_logs
                WHERE staff_id = ?
            `

            const [rows] = await db.execute(sql, [
                staff_id
            ])

            res.json(success(rows))

        } catch (err) {
            console.error(err)

            res.status(500).json(
                error("Internal server error")
            )
        }
    }
)


// GET /logs/all
// Role: Admin
// Admin can see all teaching logs

router.get("/all",
    authenticate,
    authorize("Admin"),
    async (req, res) => {
        try {
            const sql = `
                SELECT * FROM teaching_logs
            `

            const [rows] = await db.execute(sql)

            res.json(success(rows))

        } catch (err) {
            console.error(err)

            res.status(500).json(
                error("Internal server error")
            )
        }
    }
)


// GET /logs/:logId
// Role: Admin and Staff
// Admin can see any teaching log
// Staff can see only their own teaching log

router.get("/:logId",
    authenticate,
    authorize("Admin", "Staff"),
    async (req, res) => {
        try {
            const log_id = req.params.logId
            const role = req.user.role
            const staff_id = req.user.user_id

            let sql
            let values

            if (role === "Admin") {

                sql = `
                    SELECT * FROM teaching_logs
                    WHERE log_id = ?
                `

                values = [log_id]

            } else {

                sql = `
                    SELECT * FROM teaching_logs
                    WHERE log_id = ?
                    AND staff_id = ?
                `

                values = [log_id, staff_id]
            }

            const [rows] = await db.execute(sql, values)

            if (rows.length > 0) {
                return res.json(success(rows[0]))
            }

            res.status(404).json(
                error("Teaching log not found")
            )

        } catch (err) {
            console.error(err)

            res.status(500).json(
                error("Internal server error")
            )
        }
    }
)


router.put("/:logId", authenticate, authorize("Staff"), async (req, res) => {
    try {
        const {topicsCovered, actualStartTime, actualEndTime, hoursCompleted, remarks} = req.body
        const sql = `UPDATE teaching_logs SET topics_covered=?, actual_start_time=?, actual_end_time=?,
                     hours_completed=?, remarks=?, status='pending',
                     rejected_reason=NULL, reviewed_by=NULL, reviewed_at=NULL
                     WHERE log_id=? AND staff_id=? AND status<>'approved'`
        const [result] = await db.execute(sql, [topicsCovered, actualStartTime, actualEndTime,
            hoursCompleted, remarks, req.params.logId, req.user.id])
        if (result.affectedRows > 0)
            res.json(success("Teaching log updated successfully and sent for review"))
        else
            res.status(404).json(error("Log not found or cannot be updated"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})

// DELETE: DELETE /logs/:logId
router.delete("/:logId", authenticate, authorize("Staff"), async (req, res) => {
    try {
        const sql = "DELETE FROM teaching_logs WHERE log_id=? AND staff_id=? AND status<>'approved'"
        const [result] = await db.execute(sql, [req.params.logId, req.user.id])
        if (result.affectedRows > 0)
            res.json(success("Teaching log deleted successfully"))
        else
            res.status(404).json(error("Log not found or cannot be deleted"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})

// APPROVE: PUT /logs/:logId/review
router.put("/:logId/review", authenticate, authorize("Admin"), async (req, res, next) => {
    if (req.body.status !== "approved")
        return next("route")          // go to the reject route

    try {
        const sql = `UPDATE teaching_logs SET status='approved', rejected_reason=NULL,
                     reviewed_by=?, reviewed_at=NOW() WHERE log_id=?`
        const [result] = await db.execute(sql, [req.user.id, req.params.logId])
        if (result.affectedRows > 0)
            res.json(success("Teaching log approved successfully"))
        else
            res.status(404).json(error("Log not found"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})

// REJECT: PUT /logs/:logId/review
router.put("/:logId/review", authenticate, authorize("Admin"), async (req, res) => {
    try {
        const {status, rejectionReason} = req.body
        if (status !== "rejected" || !rejectionReason)
            return res.status(400).json(error("Valid status and rejection reason required"))

        const sql = `UPDATE teaching_logs SET status='rejected', rejected_reason=?,
                     reviewed_by=?, reviewed_at=NOW() WHERE log_id=?`
        const [result] = await db.execute(sql, [rejectionReason, req.user.id, req.params.logId])
        if (result.affectedRows > 0)
            res.json(success("Teaching log rejected successfully"))
        else
            res.status(404).json(error("Log not found"))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})

module.exports = router