const express = require("express");
const db = require("../db");

const router = express.Router();

router.get("/summary", (req, res) => {
  const totalCustomers = db.prepare(`SELECT COUNT(*) AS c FROM customers`).get().c;
  const totalOrders = db.prepare(`SELECT COUNT(*) AS c FROM orders`).get().c;
  const ordersTotal = db.prepare(`SELECT COALESCE(SUM(amount),0) AS t FROM orders`).get().t;
  const paidTotal = db.prepare(`SELECT COALESCE(SUM(amount),0) AS t FROM payments`).get().t;
  const pendingTotal = Math.max(ordersTotal - paidTotal, 0);
  const upcomingReminders = db
    .prepare(
      `SELECT r.*, c.name AS customer_name FROM reminders r
       JOIN customers c ON c.id = r.customer_id
       WHERE r.done = 0 AND date(r.due_date) >= date('now')
       ORDER BY r.due_date ASC LIMIT 10`
    )
    .all();
  const overdueReminders = db
    .prepare(
      `SELECT r.*, c.name AS customer_name FROM reminders r
       JOIN customers c ON c.id = r.customer_id
       WHERE r.done = 0 AND date(r.due_date) < date('now')
       ORDER BY r.due_date ASC`
    )
    .all();
  const topPendingCustomers = db
    .prepare(
      `SELECT c.id, c.name, c.phone,
              COALESCE(SUM(o.amount),0) AS orders_total,
              COALESCE((SELECT SUM(amount) FROM payments p WHERE p.customer_id = c.id),0) AS paid_total
       FROM customers c
       LEFT JOIN orders o ON o.customer_id = c.id
       GROUP BY c.id
       HAVING (orders_total - paid_total) > 0
       ORDER BY (orders_total - paid_total) DESC
       LIMIT 10`
    )
    .all();

  res.json({
    total_customers: totalCustomers,
    total_orders: totalOrders,
    orders_total: ordersTotal,
    paid_total: paidTotal,
    pending_total: pendingTotal,
    upcoming_reminders: upcomingReminders,
    overdue_reminders: overdueReminders,
    top_pending_customers: topPendingCustomers,
  });
});

module.exports = router;
