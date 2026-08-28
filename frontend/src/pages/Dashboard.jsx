import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

function StatCard({ label, value, accent }) {
  return (
    <div className="card p-5">
      <p className="label">{label}</p>
      <p className={`font-display text-3xl mt-1 ${accent || "text-ink"}`}>{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getSummary().then(setSummary).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-clay">Couldn't load dashboard: {error}</p>;
  if (!summary) return <p className="text-ink/50">Loading…</p>;

  return (
    <div>
      <header className="mb-8">
        <p className="label">Today's ledger</p>
        <h1 className="font-display text-3xl md:text-4xl mt-1">Business at a glance</h1>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Customers" value={summary.total_customers} />
        <StatCard label="Orders logged" value={summary.total_orders} />
        <StatCard label="Collected" value={`Rs ${summary.paid_total.toLocaleString()}`} accent="text-moss" />
        <StatCard label="Pending" value={`Rs ${summary.pending_total.toLocaleString()}`} accent="text-clay" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-display text-lg mb-3">Who owes what</h2>
          {summary.top_pending_customers.length === 0 && (
            <p className="text-sm text-ink/50">Nobody has a pending balance right now.</p>
          )}
          <ul className="divide-y divide-sand">
            {summary.top_pending_customers.map((c) => (
              <li key={c.id} className="py-2 flex items-center justify-between text-sm">
                <Link to={`/customers/${c.id}`} className="font-medium hover:underline">
                  {c.name}
                </Link>
                <span className="text-clay font-medium">
                  Rs {(c.orders_total - c.paid_total).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5">
          <h2 className="font-display text-lg mb-3">Follow-ups due</h2>
          {summary.overdue_reminders.length === 0 && summary.upcoming_reminders.length === 0 && (
            <p className="text-sm text-ink/50">No reminders set yet.</p>
          )}
          {summary.overdue_reminders.length > 0 && (
            <div className="mb-3">
              <p className="text-xs font-semibold text-clay mb-1">Overdue</p>
              <ul className="space-y-1">
                {summary.overdue_reminders.map((r) => (
                  <li key={r.id} className="text-sm flex justify-between">
                    <span>{r.customer_name} — {r.note}</span>
                    <span className="text-ink/50">{r.due_date}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {summary.upcoming_reminders.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-moss mb-1">Upcoming</p>
              <ul className="space-y-1">
                {summary.upcoming_reminders.map((r) => (
                  <li key={r.id} className="text-sm flex justify-between">
                    <span>{r.customer_name} — {r.note}</span>
                    <span className="text-ink/50">{r.due_date}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 card p-5 bg-moss text-paper flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="font-display text-lg">Got a new WhatsApp order?</p>
          <p className="text-sm text-paper/70">Paste the chat and let Retainer draft the customer record.</p>
        </div>
        <Link to="/import" className="bg-paper text-ink px-4 py-2 rounded-xl font-medium hover:bg-white transition-colors">
          Import chat →
        </Link>
      </div>
    </div>
  );
}
