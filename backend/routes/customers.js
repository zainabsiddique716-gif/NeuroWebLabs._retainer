const express = require("express");
const { nanoid } = require("nanoid");
const db = require("../db");

const router = express.Router();

// GET all customers with computed pending balance
router.get("/", (req, res) => {
  const customers = db.prepare(`SELECT * FROM customers ORDER BY updated_at DESC`).all();
  const withBalance = customers.map((c) => {
    const ordersTotal =
      db.prepare(`SELECT COALESCE(SUM(amount),0) AS t FROM orders WHERE customer_id=?`).get(c.id).t;
    const paidTotal =
      db.prepare(`SELECT COALESCE(SUM(amount),0) AS t FROM payments WHERE customer_id=?`).get(c.id).t;
    return { ...c, orders_total: ordersTotal, paid_total: paidTotal, pending: Math.max(ordersTotal - paidTotal, 0) };
  });
  res.json(withBalance);
});

// GET one customer with orders, payments, reminders
router.get("/:id", (req, res) => {
  const customer = db.prepare(`SELECT * FROM customers WHERE id=?`).get(req.params.id);
  if (!customer) return res.status(404).json({ error: "Customer not found" });
  const orders = db.prepare(`SELECT * FROM orders WHERE customer_id=? ORDER BY created_at DESC`).all(req.params.id);
  const payments = db.prepare(`SELECT * FROM payments WHERE customer_id=? ORDER BY paid_on DESC`).all(req.params.id);
  const reminders = db.prepare(`SELECT * FROM reminders WHERE customer_id=? ORDER BY due_date ASC`).all(req.params.id);
  res.json({ ...customer, orders, payments, reminders });
});

// CREATE
router.post("/", (req, res) => {
  const { name, phone, notes, source } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });
  const id = nanoid();
  db.prepare(
    `INSERT INTO customers (id, name, phone, notes, source) VALUES (?, ?, ?, ?, ?)`
  ).run(id, name, phone || "", notes || "", source || "manual");
  res.status(201).json(db.prepare(`SELECT * FROM customers WHERE id=?`).get(id));
});

// UPDATE
router.put("/:id", (req, res) => {
  const existing = db.prepare(`SELECT * FROM customers WHERE id=?`).get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Customer not found" });
  const { name, phone, notes } = req.body;
  db.prepare(
    `UPDATE customers SET name=?, phone=?, notes=?, updated_at=datetime('now') WHERE id=?`
  ).run(name ?? existing.name, phone ?? existing.phone, notes ?? existing.notes, req.params.id);
  res.json(db.prepare(`SELECT * FROM customers WHERE id=?`).get(req.params.id));
});

// DELETE
router.delete("/:id", (req, res) => {
  const result = db.prepare(`DELETE FROM customers WHERE id=?`).run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Customer not found" });
  res.status(204).end();
});

module.exports = router;
