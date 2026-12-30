const express = require("express");
const db = require("../utils/db");
const { success, error } = require("../utils/apiresponce");
const { authenticate, authorize } = require("../middlewares/auth");

const router = express.Router();
const allowedSessionTypes = ["theory", "lab", "practical"];

router.get("/my", authenticate, authorize("Staff"), async (req, res) => {
  try {
    const sql = `SELECT 
    ds.schedule_id,
    c.course_name,
    m.module_name,
    ds.schedule_date,
    ds.start_time,
    ds.end_time,
    ds.session_type,
    ds.topic,
    ds.status
FROM daily_schedules ds

JOIN schedule_staff ss
    ON ds.schedule_id = ss.schedule_id

JOIN courses c
    ON ds.course_id = c.course_id

JOIN modules m
    ON ds.module_id = m.module_id

WHERE ss.staff_id = ?

ORDER BY ds.schedule_date, ds.start_time`;
    const [rows] = await db.execute(sql, [req.user.id]);
    res.json(success(rows));
  } catch (err) {
    console.log(err);
    res.status(500).json(error("Unable to load daily schedule"));
  }
});
router.get("/all", authenticate, authorize("Admin"), async (req, res) => {
  try {
    const sql = `SELECT
    ds.schedule_id,
    ds.weekly_schedule_id,
    ds.course_id,
    c.course_name,
    ds.module_id,
    m.module_name,
    ds.schedule_date,
    ds.start_time,
    ds.end_time,
    ds.session_type,
    ds.topic,
    ds.status,
    JSON_ARRAYAGG(
        JSON_OBJECT(
            'staff_id', u.user_id,
            'name', u.name,
            'email', u.email,
            'designation', u.designation
        )
    ) AS staff
FROM daily_schedules ds
JOIN courses c
    ON ds.course_id = c.course_id
JOIN modules m
    ON ds.module_id = m.module_id
JOIN schedule_staff ss
    ON ds.schedule_id = ss.schedule_id
JOIN users u
    ON ss.staff_id = u.user_id
GROUP BY ds.schedule_id
ORDER BY ds.schedule_date, ds.start_time`;

    const [rows] = await db.execute(sql);
    res.json(success(rows));
  } catch (err) {
    console.log(err);
    res.status(500).json(error("Unable to load daily schedule"));
  }
});
router.get(
  "/:schedule_id",
  authenticate,
  authorize("Admin", "Staff"),
  async (req, res) => {
    try {
      const sql = `SELECT
    ds.schedule_id,
    c.course_name,
    m.module_name,
    ds.schedule_date,
    ds.start_time,
    ds.end_time,
    ds.session_type,
    ds.topic,
    ds.status,
    u.user_id AS staff_id,
    u.name AS staff_name,
    u.email AS staff_email
FROM daily_schedules ds
JOIN courses c
    ON ds.course_id = c.course_id
JOIN modules m
    ON ds.module_id = m.module_id
LEFT JOIN schedule_staff ss
    ON ds.schedule_id = ss.schedule_id
LEFT JOIN users u
    ON ss.staff_id = u.user_id
WHERE ds.schedule_id = ?
  AND (? = 'Admin' OR ss.staff_id = ?)`;
      const [rows] = await db.execute(sql, [
        req.params.schedule_id,
        req.user.role,
        req.user.id,
      ]);

      if (rows.length === 0) {
        return res.status(404).json(error("Schedule not found"));
      }

      res.status(200).json(success(rows));
    } catch (err) {
      console.log(err);
      res.status(500).json(error("Unable to load daily schedule"));
    }
  },
);
router.post("/add", authenticate, authorize("Admin"), async (req, res) => {
  const sql =
    "INSERT INTO daily_schedules(course_id, module_id, schedule_date, start_time, end_time, session_type, topic, status, created_by) VALUES(?,?,?,?,?,?,?,?,?)";

  const {
    courseId,
    moduleId,
    staffIds,
    scheduleDate,
    startTime,
    endTime,
    sessionType,
    topic,
    status,
  } = req.body;

  const created_by = req.user.id;

  if (!Array.isArray(staffIds) || staffIds.length === 0) {
    return res.status(400).json(error("At least one staff ID is required"));
  }

  try {
    const [result] = await db.execute(sql, [
      courseId,
      moduleId,
      scheduleDate,
      startTime,
      endTime,
      sessionType,
      topic,
      status,
      created_by,
    ]);

    db.beginTransaction;
    const staffValues = staffIds.map((staffId) => [result.insertId, staffId]);
    const [staffResult] = await db.query(
      "INSERT INTO schedule_staff (schedule_id, staff_id) VALUES ?",
      [staffValues],
    );
    db.commit;

    if (
      result.affectedRows === 1 &&
      staffResult.affectedRows === staffIds.length
    ) {
      res.status(201).json(
        success({
          id: result.insertId,
          courseId,
          moduleId,
          staffIds,
          scheduleDate,
          startTime,
          endTime,
          sessionType,
          topic,
          status,
          created_by,
        }),
      );
    } else {
      res.status(400).json(error("Daily schedule is not added"));
    }
  } catch (err) {
    console.log(err);
    res.status(500).json(error("Unable to add daily schedule"));
  }
});
router.put("/:scheduleId", authenticate,authorize("Admin"), async (req, res) => {
  try {
    const {
      weekly_schedule_id,
      course_id,
      module_id,
      schedule_date,
      start_time,
      end_time,
      session_type,
      topic,
      status,
    } = req.body;

    // Basic validation to prevent undefined bind parameters
    if (!course_id || !schedule_date || !start_time || !end_time || !session_type || !topic || !status) {
      return res.status(400).json(error("Missing required schedule fields"));
    }

    if (!allowedSessionTypes.includes(session_type)) {
      return res.status(400).json(
        error(`Invalid session_type. Allowed values: ${allowedSessionTypes.join(", ")}`)
      );
    }

    const [existingRows] = await db.execute(
      "SELECT weekly_schedule_id FROM daily_schedules WHERE schedule_id = ?",
      [req.params.scheduleId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json(error("Schedule not found"));
    }

    const desiredWeeklyScheduleId =
      weekly_schedule_id ?? existingRows[0].weekly_schedule_id;

    const [weeklyRows] = await db.execute(
      `SELECT 1 FROM weekly_schedules
       WHERE weekly_schedule_id = ? AND course_id = ? AND module_id = ?`,
      [desiredWeeklyScheduleId, course_id, module_id ?? null]
    );

    if (weeklyRows.length === 0) {
      return res.status(400).json(
        error("weekly_schedule_id, course_id, and module_id do not match a weekly schedule")
      );
    }

    const sql = `
      UPDATE daily_schedules 
      SET weekly_schedule_id = ?, course_id = ?, module_id = ?, schedule_date = ?, start_time = ?, 
          end_time = ?, session_type = ?, topic = ?, status = ? 
      WHERE schedule_id = ?
    `;

    const [result] = await db.execute(sql, [
      desiredWeeklyScheduleId,
      course_id,
      module_id ?? null, // Safe fallback if module_id is optional
      schedule_date,
      start_time,
      end_time,
      session_type,
      topic,
      status,
      req.params.scheduleId,
    ]);

    if (result.affectedRows === 1) {
      return res.json(success({ message: "Schedule updated successfully" }));
    } else {
      return res.status(404).json(error("Schedule not found"));
    }
  } catch (err) {
    console.error(err);
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json(
        error("weekly_schedule_id, course_id, and module_id do not match a weekly schedule")
      );
    }
    return res.status(500).json(error(err.message));
  }
});

// DELETE daily schedule
router.delete("/:scheduleId", authenticate,authorize("Admin"), async (req, res) => {
  try {
    const schedule_id = req.params.scheduleId;

    // Check related teaching logs
    const [logs] = await db.execute(
      "SELECT 1 FROM teaching_logs WHERE schedule_id = ? LIMIT 1",
      [schedule_id]
    );
    if (logs.length > 0) {
      return res
        .status(409)
        .json(error("Cannot delete schedule. Teaching logs exist."));
    }

    // Check related staff assignments
    const [staff] = await db.execute(
      "SELECT 1 FROM schedule_staff WHERE schedule_id = ? LIMIT 1",
      [schedule_id]
    );
    if (staff.length > 0) {
      return res
        .status(409)
        .json(error("Cannot delete schedule. Staff assignments exist."));
    }

    // Delete daily schedule
    const sql = "DELETE FROM daily_schedules WHERE schedule_id = ?";
    const [result] = await db.execute(sql, [schedule_id]);

    if (result.affectedRows === 1) {
      return res.json(success({ message: "Schedule deleted successfully" }));
    } else {
      return res.status(404).json(error("Schedule not found"));
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json(error(err.message));
  }
});
module.exports = router;
