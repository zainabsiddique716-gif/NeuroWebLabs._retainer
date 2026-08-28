import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api.js";

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [error, setError] = useState("");

  const [orderForm, setOrderForm] = useState({ description: "", amount: "", due_date: "" });
  const [paymentForm, setPaymentForm] = useState({ amount: "", type: "advance", note: "" });
  const [reminderForm, setReminderForm] = useState({ note: "", due_date: "" });

  const load = () => api.getCustomer(id).then(setCustomer).catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, [id]);

  async function addOrder(e) {
    e.preventDefault();
    if (!orderForm.description && !orderForm.amount) return;
    await api.createOrder({ customer_id: id, ...orderForm, amount: Number(orderForm.amount) || 0 });
    setOrderForm({ description: "", amount: "", due_date: "" });
    load();
  }

  async function addPayment(e) {
    e.preventDefault();
    if (!paymentForm.amount) return;
    await api.createPayment({ customer_id: id, ...paymentForm, amount: Number(paymentForm.amount) });
    setPaymentForm({ amount: "", type: "advance", note: "" });
    load();
  }

  async function addReminder(e) {
    e.preventDefault();
    if (!reminderForm.note || !reminderForm.due_date) return;
    await api.createReminder({ customer_id: id, ...reminderForm });
    setReminderForm({ note: "", due_date: "" });
    load();
  }

  async function removeCustomer() {
    if (!confirm(`Delete ${customer.name}? This removes their orders and payments too.`)) return;
    await api.deleteCustomer(id);
    navigate("/customers");
  }

  if (error) return <p className="text-clay">{error}</p>;
  if (!customer) return <p className="text-ink/50">Loading…</p>;

  const ordersTotal = customer.orders.reduce((a, o) => a + o.amount, 0);
  const paidTotal = customer.payments.reduce((a, p) => a + p.amount, 0);
  const pending = Math.max(ordersTotal - paidTotal, 0);

  return (
    <div>
      <header className="mb-6 flex items-start justify-between flex-wrap gap-3">
        <div>
          <p className="label">Customer</p>
          <h1 className="font-display text-3xl mt-1">{customer.name}</h1>
          <p className="text-ink/60 text-sm mt-1">{customer.phone || "No phone on file"}</p>
          {customer.notes && <p className="text-ink/50 text-sm mt-1">{customer.notes}</p>}
        </div>
        <button onClick={removeCustomer} className="btn-secondary text-clay">
          Delete customer
        </button>
      </header>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card p-4">
          <p className="label">Orders total</p>
          <p className="font-display text-2xl mt-1">Rs {ordersTotal.toLocaleString()}</p>
        </div>
        <div className="card p-4">
          <p className="label">Paid</p>
          <p className="font-display text-2xl mt-1 text-moss">Rs {paidTotal.toLocaleString()}</p>
        </div>
        <div className="card p-4">
          <p className="label">Pending</p>
          <p className="font-display text-2xl mt-1 text-clay">Rs {pending.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Orders */}
        <section className="card p-5">
          <h2 className="font-display text-lg mb-3">Orders</h2>
          <ul className="space-y-2 mb-4">
            {customer.orders.map((o) => (
              <li key={o.id} className="text-sm border-b border-sand pb-2">
                <div className="flex justify-between">
                  <span className="font-medium">{o.description || "Order"}</span>
                  <span>Rs {o.amount.toLocaleString()}</span>
                </div>
                <div className="text-ink/50 text-xs mt-0.5">
                  {o.status} {o.order_date ? `· ordered ${o.order_date}` : ""} {o.due_date ? `· due ${o.due_date}` : ""}
                </div>
              </li>
            ))}
            {customer.orders.length === 0 && <p className="text-sm text-ink/40">No orders yet.</p>}
          </ul>
          <form onSubmit={addOrder} className="space-y-2">
            <input
              className="input"
              placeholder="Description (e.g. Bridal dress, size M)"
              value={orderForm.description}
              onChange={(e) => setOrderForm({ ...orderForm, description: e.target.value })}
            />
            <div className="flex gap-2">
              <input
                className="input"
                placeholder="Amount (Rs)"
                type="number"
                value={orderForm.amount}
                onChange={(e) => setOrderForm({ ...orderForm, amount: e.target.value })}
              />
              <input
                className="input"
                type="date"
                value={orderForm.due_date}
                onChange={(e) => setOrderForm({ ...orderForm, due_date: e.target.value })}
              />
            </div>
            <button className="btn-primary text-sm">+ Add order</button>
          </form>
        </section>

        {/* Payments */}
        <section className="card p-5">
          <h2 className="font-display text-lg mb-3">Payments</h2>
          <ul className="space-y-2 mb-4">
            {customer.payments.map((p) => (
              <li key={p.id} className="text-sm border-b border-sand pb-2 flex justify-between">
                <span>
                  {p.type} {p.note ? `· ${p.note}` : ""}
                </span>
                <span className="text-moss font-medium">Rs {p.amount.toLocaleString()}</span>
              </li>
            ))}
            {customer.payments.length === 0 && <p className="text-sm text-ink/40">No payments recorded.</p>}
          </ul>
          <form onSubmit={addPayment} className="space-y-2">
            <div className="flex gap-2">
              <input
                className="input"
                placeholder="Amount (Rs)"
                type="number"
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
              />
              <select
                className="input"
                value={paymentForm.type}
                onChange={(e) => setPaymentForm({ ...paymentForm, type: e.target.value })}
              >
                <option value="advance">Advance</option>
                <option value="full">Full payment</option>
                <option value="installment">Installment</option>
              </select>
            </div>
            <input
              className="input"
              placeholder="Note (e.g. via Easypaisa)"
              value={paymentForm.note}
              onChange={(e) => setPaymentForm({ ...paymentForm, note: e.target.value })}
            />
            <button className="btn-primary text-sm">+ Record payment</button>
          </form>
        </section>
      </div>

      {/* Reminders */}
      <section className="card p-5 mt-6">
        <h2 className="font-display text-lg mb-3">Follow-up reminders</h2>
        <ul className="space-y-2 mb-4">
          {customer.reminders.map((r) => (
            <li key={r.id} className="text-sm flex items-center justify-between border-b border-sand pb-2">
              <span className={r.done ? "line-through text-ink/40" : ""}>
                {r.note} — {r.due_date}
              </span>
              {!r.done && (
                <button
                  className="text-xs text-moss hover:underline"
                  onClick={() => api.markReminderDone(r.id).then(load)}
                >
                  Mark done
                </button>
              )}
            </li>
          ))}
          {customer.reminders.length === 0 && <p className="text-sm text-ink/40">No reminders set.</p>}
        </ul>
        <form onSubmit={addReminder} className="flex gap-2 flex-wrap">
          <input
            className="input flex-1 min-w-[200px]"
            placeholder="Reminder note (e.g. Follow up on balance)"
            value={reminderForm.note}
            onChange={(e) => setReminderForm({ ...reminderForm, note: e.target.value })}
          />
          <input
            className="input w-40"
            type="date"
            value={reminderForm.due_date}
            onChange={(e) => setReminderForm({ ...reminderForm, due_date: e.target.value })}
          />
          <button className="btn-primary text-sm">+ Set reminder</button>
        </form>
      </section>
    </div>
  );
}
