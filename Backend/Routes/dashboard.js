const express = require('express')
const db = require('../utils/db')
const {success, error} = require('../utils/apiResponse')
const {authenticate} = require('../auth.js')
const router = express.Router()

// SUM() comes back as text or null, so convert to numbers
const toNumbers = (row) =>
    Object.fromEntries(Object.entries(row).map(([key, value]) => [key, Number(value || 0)]))

// GET /dashboard/admin
router.get("/admin", authenticate, async (req, res) => {
    try {
        if (req.user.role !== "Admin")
            return res.status(403).json(error("Access denied"))

        const [[staff]] = await db.execute(
            "SELECT COUNT(*) AS activeStaff FROM users WHERE role='Staff' AND status='active'")

        const [[courses]] = await db.execute(
            `SELECT COUNT(*) AS totalCourses,
                    SUM(status='ongoing') AS ongoingCourses,
                    SUM(status='upcoming') AS upcomingCourses
             FROM courses`)

        const [[schedules]] = await db.execute(
            `SELECT COUNT(*) AS totalSchedules,
                    SUM(status='completed') AS completedSchedules
             FROM daily_schedules`)

        const [[logs]] = await db.execute(
            `SELECT COUNT(*) AS totalLogs,
                    SUM(status='pending') AS pendingLogs,
                    SUM(status='approved') AS approvedLogs,
                    SUM(status='rejected') AS rejectedLogs,
                    SUM(IF(status='approved', hours_completed, 0)) AS totalApprovedHours
             FROM teaching_logs`)

        res.json(success(toNumbers({...staff, ...courses, ...schedules, ...logs})))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})

// GET /dashboard/staff
router.get("/staff", authenticate, async (req, res) => {
    try {
        if (req.user.role !== "Staff")
            return res.status(403).json(error("Access denied"))

        const [[schedules]] = await db.execute(
            `SELECT COUNT(*) AS totalSchedules,
                    SUM(d.status='scheduled' AND d.schedule_date >= CURDATE()) AS upcomingSchedules,
                    SUM(d.status='completed') AS completedSchedules,
                    SUM(d.status='missed') AS missedSchedules
             FROM schedule_staff s
             JOIN daily_schedules d ON s.schedule_id = d.schedule_id
             WHERE s.staff_id=?`, [req.user.id])

        const [[logs]] = await db.execute(
            `SELECT COUNT(*) AS totalLogs,
                    SUM(status='pending') AS pendingLogs,
                    SUM(status='approved') AS approvedLogs,
                    SUM(status='rejected') AS rejectedLogs,
                    SUM(IF(status='approved', hours_completed, 0)) AS approvedHours
             FROM teaching_logs
             WHERE staff_id=?`, [req.user.id])

        res.json(success(toNumbers({...schedules, ...logs})))
    } catch (err) {
        console.error(err)
        res.status(500).json(error("Internal server error"))
    }
})

module.exports = router