const express = require("express");
const db = require("../utils/db");
const { success, error } = require("../utils/apiResponse");
require("dotenv").config();
const { authenticate, authorize } = require("../Middlewares/auth");
const router = express.Router();
//Course Management
router.get(
  "/",
  authenticate,
  authorize("Admin", "Staff"),
  async (req, res, next) => {
    try {
      const [rows] = await db.execute("SELECT * FROM Courses");
      if (rows) res.json(success(rows));
      else res.json(error("course not found!"));
    } catch (err) {
      console.error(err);
      res.status(500).json(error("Internal server error"));
    }
  },
);
router.get(
  "/:courseid",
  authenticate,
  authorize("Admin", "Staff"),
  async (req, res) => {
    try {
      const sql = "SELECT * FROM courses WHERE course_id=?";
      const [rows] = await db.execute(sql, [req.params.courseid]);
      if (rows[0]) res.json(success(rows[0]));
      else res.json(error("course not Found"));
    } catch (err) {
      console.error(err);
      res.status(500).json(error("Internal server error"));
    }
  },
);

router.post("/", authenticate, authorize("Admin"), async (req, res) => {
  try {
    const sql =
      "INSERT INTO courses (course_name, description, start_date,end_date,total_planned_hours,status) VALUES (?, ?, ?, ?, ?,?)";
    const {
      course_name,
      description,
      start_date,
      end_date,
      total_planned_hours,
      status,
    } = req.body;
    const [rows] = await db.execute(sql, [
      course_name,
      description,
      start_date,
      end_date,
      total_planned_hours,
      status,
    ]);
    if (rows.affectedRows === 1)
      res.json(
        success({
          course_id: rows.insertId,
          course_name,
          description,
          start_date,
          end_date,
          total_planned_hours,
          status,
        }),
      );
    else res.json(error("course not saved"));
  } catch (err) {
    console.error(err);
    res.status(500).json(error("Internal server error"));
  }
});
router.put("/:courseid", authenticate, authorize("Admin"), async (req, res) => {
  try {
    const sql =
      "UPDATE courses SET course_name=?, description=?, start_date=?, end_date=?, total_planned_hours=? ,status=? WHERE course_id=?";
    const {
      course_name,
      description,
      start_date,
      end_date,
      total_planned_hours,
      status,
    } = req.body;
    const [rows] = await db.execute(sql, [
      course_name,
      description,
      start_date,
      end_date,
      total_planned_hours,
      status,
      req.params.courseid,
    ]);
    if (rows.affectedRows > 0) res.json(success({ count: rows.affectedRows }));
    else res.json(error("course not found!"));
  } catch (err) {
    console.error(err);
    res.status(500).json(error("Internal server error"));
  }
});
router.delete(
  "/:course_id",
  authenticate,
  authorize("Admin"),
  async (req, res) => {
    const sql = "DELETE FROM courses WHERE course_id=?";
    try {
      const [result] = await db.execute(sql, [req.params.course_id]);
      if (result.affectedRows > 0) {
        res.json(success({ count: result.affectedRows }));
      } else {
        res.status(404).json(error("Course not found"));
      }
    } catch (err) {
      res.status(500).json(error("Unable to delete course"));
    }
  },
);

module.exports = router;
