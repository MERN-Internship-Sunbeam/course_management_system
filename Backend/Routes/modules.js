const express = require("express");
const db = require("../utils/db");
const { success, error } = require("../utils/apiResponse");
const { authenticate, authorize } = require("../Middlewares/auth");

const router = express.Router();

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

    if (!rows[0]) {
      res.status(404).json(error("No module found"));
      return;
    }

    res.status(200).json(success(rows[0]));
  } catch (err) {
    res.status(500).json(error("Unable to load module"));
  }
});

router.post("/", authenticate, authorize("Admin"), async (req, res) => {
  const { course_id, module_name, description, planned_hours, status } =
    req.body;
  try {
    const [result] = await db.execute(
      "INSERT INTO modules (course_id, module_name, description, planned_hours,status) VALUES (?, ?, ?, ?,?)",
      [course_id, module_name, description, planned_hours, status],
    );
    if (result.affectedRows === 1) {
      res.json(
        success({
          module_id: result.insertId,
          course_id,
          module_name,
          description,
          planned_hours,
          status,
        }),
      );
    } else {
      res.json(error("Module is not added"));
    }
  } catch (err) {
    res.status(500).json(error("Unable to add module"));
  }
});

router.put(
  "/:module_id",
  authenticate,
  authorize("Admin"),
  async (req, res) => {
    const { module_name, description, planned_hours, status } = req.body;
    try {
      const [result] = await db.execute(
        "UPDATE modules SET module_name = ?, description = ?, planned_hours = ?,status=? WHERE module_id = ?",
        [module_name, description, planned_hours, status, req.params.module_id],
      );

      if (result.affectedRows === 0) {
        const [rows] = await db.execute(
          "SELECT module_id FROM modules WHERE module_id = ?",
          [req.params.module_id],
        );

        if (rows.length === 0) {
          return res.status(404).json(error("Module not found"));
        }
      }

      return res.json(success({ count: result.affectedRows }));
    } catch (err) {
      res.status(500).json(error("Unable to update module"));
    }
  },
);

router.delete(
  "/:module_id",
  authenticate,
  authorize("Admin"),
  async (req, res) => {
    try {
      const [result] = await db.execute(
        "DELETE FROM modules WHERE module_id = ?",
        [req.params.module_id],
      );
      if (!result.affectedRows) {
        return res.status(404).json(error("Module not found"));
      }
      res.json(success({ count: result.affectedRows }));
    } catch (err) {
      res.status(500).json(error("Unable to delete module"));
    }
  },
);

module.exports = router;
