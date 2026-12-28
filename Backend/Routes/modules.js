const express = require("express");
const db = require("../utils/db");
const { success, error } = require("../utils/apiResponse");
const { authenticate } = require("../auth.js");

const router = express.Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM modules");
    res.json(success(rows));
  } catch (err) {
    res.status(500).json(error("Unable to load modules"));
  }
});

router.get("/course/:course_id", authenticate, async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT * FROM modules WHERE course_id = ?",
      [req.params.course_id],
    );
    res.json(success(rows));
  } catch (err) {
    res.status(500).json(error("Unable to load course modules"));
  }
});

router.get("/:module_id", authenticate, async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT * FROM modules WHERE module_id = ?",
      [req.params.module_id],
    );
    if (rows[0]) {
      res.json(success(rows[0]));
    } else {
      res.json(error("No module found"));
    }
  } catch (err) {
    res.status(500).json(error("Unable to load module"));
  }
});

router.post("/", authenticate, async (req, res) => {
  const { course_id, module_name, description, planned_hours } = req.body;
  try {
    const [result] = await db.execute(
      "INSERT INTO modules (course_id, module_name, description, planned_hours) VALUES (?, ?, ?, ?)",
      [course_id, module_name, description, planned_hours],
    );
    if (result.affectedRows === 1) {
      res.json(
        success({
          module_id: result.insertId,
          course_id,
          module_name,
          description,
          planned_hours,
        }),
      );
    } else {
      res.json(error("Module is not added"));
    }
  } catch (err) {
    res.status(500).json(error("Unable to add module"));
  }
});

router.put("/:module_id", authenticate, async (req, res) => {
  const { module_name, description, planned_hours } = req.body;
  try {
    const [result] = await db.execute(
      "UPDATE modules SET module_name = ?, description = ?, planned_hours = ? WHERE module_id = ?",
      [module_name, description, planned_hours, req.params.module_id],
    );
    res.json(success({ count: result.affectedRows }));
  } catch (err) {
    res.status(500).json(error("Unable to update module"));
  }
});

router.patch("/:module_id/status/:status", authenticate, async (req, res) => {
  try {
    const [result] = await db.execute(
      "UPDATE modules SET status = ? WHERE module_id = ?",
      [req.params.status, req.params.module_id],
    );
    res.json(success({ count: result.affectedRows }));
  } catch (err) {
    res.status(500).json(error("Unable to update module status"));
  }
});

router.delete("/:module_id", authenticate, async (req, res) => {
  try {
    const [result] = await db.execute(
      "DELETE FROM modules WHERE module_id = ?",
      [req.params.module_id],
    );
    res.json(success({ count: result.affectedRows }));
  } catch (err) {
    res.status(500).json(error("Unable to delete module"));
  }
});

module.exports = router;
