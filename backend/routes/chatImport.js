const express = require("express");
const { nanoid } = require("nanoid");
const db = require("../db");
const { parseWhatsAppChat } = require("../utils/chatParser");

const router = express.Router();

// STEP 1: Upload/paste raw chat text -> get back a draft extraction (nothing saved as a customer yet)
router.post("/parse", (req, res) => {
  const { raw_text, owner_name } = req.body;
  if (!raw_text || raw_text.trim().length < 5) {
    return res.status(400).json({ error: "raw_text is required" });
  }
  const extracted = parseWhatsAppChat(raw_text, owner_name || "");
  const id = nanoid();
  db.prepare(
    `INSERT INTO chat_imports (id, raw_text, extracted_json, status) VALUES (?, ?, ?, 'draft')`
  ).run(id, raw_text, JSON.stringify(extracted));
  res.status(201).json({ import_id: id, extracted });
});

// STEP 2: Business owner confirms/edits the draft -> creates real customer + order + payment records
router.post("/:id/confirm", (req, res) => {
  const imp = db.prepare(`SELECT * FROM chat_imports WHERE id=?`).get(req.params.id);
  if (!imp) return res.status(404).json({ error: "Import not found" });

  const { customer, order, payment } = req.body;
  if (!customer || !customer.name) return res.status(400).json({ error: "customer.name is required" });

  const customerId = nanoid();
  db.prepare(
    `INSERT INTO customers (id, name, phone, notes, source) VALUES (?, ?, ?, ?, 'whatsapp_import')`
  ).run(customerId, customer.name, customer.phone || "", customer.notes || "");

  let orderId = null;
  if (order && (order.description || order.amount)) {
    orderId = nanoid();
    db.prepare(
      `INSERT INTO orders (id, customer_id, description, amount, status, order_date)
       VALUES (?, ?, ?, ?, 'pending', ?)`
    ).run(orderId, customerId, order.description || "", order.amount || 0, order.order_date || null);
  }

  if (payment && payment.amount) {
    db.prepare(
      `INSERT INTO payments (id, customer_id, order_id, amount, type, note)
       VALUES (?, ?, ?, ?, 'advance', 'From WhatsApp import')`
    ).run(nanoid(), customerId, orderId, payment.amount);
  }

  db.prepare(`UPDATE chat_imports SET customer_id=?, status='confirmed' WHERE id=?`).run(
    customerId, req.params.id
  );

  res.status(201).json({ customer_id: customerId, order_id: orderId });
});

router.get("/", (req, res) => {
  res.json(db.prepare(`SELECT id, status, customer_id, created_at FROM chat_imports ORDER BY created_at DESC`).all());
});

module.exports = router;
