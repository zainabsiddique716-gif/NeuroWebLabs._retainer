const express = require("express");
const { nanoid } = require("nanoid");
const db = require("../db");

const router = express.Router();

router.get("/", (req, res) => {
  res.json(db.prepare(`SELECT r.*, c.name AS customer_name FROM reminders r
    JOIN customers c ON c.id = r.customer_id ORDER BY r.due_date ASC`).all());
});

router.post("/", (req, res) => {
  const { customer_id, note, due_date } = req.body;
  if (!customer_id || !note || !due_date)
    return res.status(400).json({ error: "customer_id, note and due_date are required" });
  const id = nanoid();
  db.prepare(`INSERT INTO reminders (id, customer_id, note, due_date) VALUES (?, ?, ?, ?)`).run(
    id, customer_id, note, due_date
  );
  res.status(201).json(db.prepare(`SELECT * FROM reminders WHERE id=?`).get(id));
});

router.put("/:id/done", (req, res) => {
  const result = db.prepare(`UPDATE reminders SET done=1 WHERE id=?`).run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Reminder not found" });
  res.json(db.prepare(`SELECT * FROM reminders WHERE id=?`).get(req.params.id));
});

router.delete("/:id", (req, res) => {
  const result = db.prepare(`DELETE FROM reminders WHERE id=?`).run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Reminder not found" });
  res.status(204).end();
});

module.exports = router;
