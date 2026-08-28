const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

require("./db"); // initializes schema on boot

const customersRouter = require("./routes/customers");
const ordersRouter = require("./routes/orders");
const paymentsRouter = require("./routes/payments");
const remindersRouter = require("./routes/reminders");
const chatImportRouter = require("./routes/chatImport");
const reportsRouter = require("./routes/reports");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use(morgan("dev"));

app.get("/api/health", (req, res) => res.json({ ok: true, service: "retainer-backend" }));

app.use("/api/customers", customersRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/reminders", remindersRouter);
app.use("/api/chat-import", chatImportRouter);
app.use("/api/reports", reportsRouter);

app.use((req, res) => res.status(404).json({ error: "Not found" }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Server error", detail: err.message });
});

app.listen(PORT, () => {
  console.log(`Retainer backend running on http://localhost:${PORT}`);
});
