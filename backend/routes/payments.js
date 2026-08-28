const express = require("express");
const { nanoid } = require("nanoid");
const db = require("../db");

const router = express.Router();

router.get("/", (req, res) => {
  res.json(db.prepare(`SELECT * FROM payments ORDER BY paid_on DESC`).all());
});

router.post("/", (req, res) => {
  const { customer_id, order_id, amount, type, note, paid_on } = req.body;
  if (!customer_id || !amount) return res.status(400).json({ error: "customer_id and amount are required" });
  const id = nanoid();
  db.prepare(
    `INSERT INTO payments (id, customer_id, order_id, amount, type, note, paid_on)
     VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, datetime('now')))`
  ).run(id, customer_id, order_id || null, amount, type || "advance", note || "", paid_on || null);
  res.status(201).json(db.prepare(`SELECT * FROM payments WHERE id=?`).get(id));
});

router.delete("/:id", (req, res) => {
  const result = db.prepare(`DELETE FROM payments WHERE id=?`).run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Payment not found" });
  res.status(204).end();
});

module.exports = router;
