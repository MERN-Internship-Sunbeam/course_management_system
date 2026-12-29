const express = require("express");
const db = require("../utils/db");
const { success, error } = require("../utils/apiResponse");
const { authenticate: authentication } = require("../auth.js");

const router = express.Router();

router.get("/my-schedules", authentication, async (req, res) => {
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
router.get("/all", authentication, async (req, res) => {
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
router.get("/:schedule_id", authentication, async (req, res) => {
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
WHERE ds.schedule_id = ?`;
    const [rows] = await db.execute(sql, [req.params.schedule_id]);
    res.json(success(rows));
  } catch (err) {
    console.log(err);
    res.status(500).json(error("Unable to load daily schedule"));
  }
});
router.post("/", authentication, async (req, res) => {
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

    const staffSql =
      "INSERT INTO schedule_staff(schedule_id, staff_id) VALUES(?,?)";

    const [staffResult] = await db.execute(staffSql, [
      result.insertId,
      staffIds[0],
    ]);

    if (result.affectedRows === 1 && staffResult.affectedRows === 1) {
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
module.exports = router;
