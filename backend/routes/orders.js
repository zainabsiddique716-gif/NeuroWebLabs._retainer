const express = require("express");
const { nanoid } = require("nanoid");
const db = require("../db");

const router = express.Router();

router.get("/", (req, res) => {
  res.json(db.prepare(`SELECT * FROM orders ORDER BY created_at DESC`).all());
});

router.post("/", (req, res) => {
  const { customer_id, description, amount, status, order_date, due_date } = req.body;
  if (!customer_id) return res.status(400).json({ error: "customer_id is required" });
  const id = nanoid();
  db.prepare(
    `INSERT INTO orders (id, customer_id, description, amount, status, order_date, due_date)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, customer_id, description || "", amount || 0, status || "pending", order_date || null, due_date || null);
  db.prepare(`UPDATE customers SET updated_at=datetime('now') WHERE id=?`).run(customer_id);
  res.status(201).json(db.prepare(`SELECT * FROM orders WHERE id=?`).get(id));
});

router.put("/:id", (req, res) => {
  const existing = db.prepare(`SELECT * FROM orders WHERE id=?`).get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Order not found" });
  const { description, amount, status, order_date, due_date } = req.body;
  db.prepare(
    `UPDATE orders SET description=?, amount=?, status=?, order_date=?, due_date=? WHERE id=?`
  ).run(
    description ?? existing.description,
    amount ?? existing.amount,
    status ?? existing.status,
    order_date ?? existing.order_date,
    due_date ?? existing.due_date,
    req.params.id
  );
  res.json(db.prepare(`SELECT * FROM orders WHERE id=?`).get(req.params.id));
});

router.delete("/:id", (req, res) => {
  const result = db.prepare(`DELETE FROM orders WHERE id=?`).run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Order not found" });
  res.status(204).end();
});

module.exports = router;
