const express = require("express");
const db = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", verifyToken, (req, res) => {
    const sql = "SELECT * FROM service_requests WHERE requested_by = ? ORDER BY created_at DESC";

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: "Server error" });
        }

        res.json(results);
    });
});

router.post("/", verifyToken, (req, res) => {
    const { title, description, category, priority, status } = req.body;

    if (!title || !category || !priority) {
        return res.status(400).json({ message: "Title, category, and priority are required" });
    }

    const sql = `
    INSERT INTO service_requests 
    (title, description, category, priority, status, requested_by)
    VALUES (?, ?, ?, ?, ?, ?)
`;

    db.query(
        sql,
        [title, description, category, priority, status || "Pending", req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: "Server error" });
            }

            res.status(201).json({ message: "Service request created successfully" });
        }
    );
});

router.put("/:id", verifyToken, (req, res) => {
    const { title, description, category, priority, status } = req.body;
    const { id } = req.params;

    const sql = `
    UPDATE service_requests 
    SET title = ?, description = ?, category = ?, priority = ?, status = ?
    WHERE id = ? AND requested_by = ?
`;

    db.query(
        sql,
        [title, description, category, priority, status, id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: "Server error" });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Request not found" });
            }

            res.json({ message: "Service request updated successfully" });
        }
    );
});

router.delete("/:id", verifyToken, (req, res) => {
    const { id } = req.params;

    const sql = "DELETE FROM service_requests WHERE id = ? AND requested_by = ?";

    db.query(sql, [id, req.user.id], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Server error" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Request not found" });
        }

        res.json({ message: "Service request deleted successfully" });
    });
});

module.exports = router;