import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [error, setError] = useState("");

  const load = () => api.getReminders().then(setReminders).catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <header className="mb-6">
        <p className="label">Stay on top of it</p>
        <h1 className="font-display text-3xl mt-1">All reminders</h1>
      </header>

      {error && <p className="text-clay mb-4">{error}</p>}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand/60 text-left text-ink/60">
            <tr>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Note</th>
              <th className="px-4 py-3 font-medium">Due</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {reminders.map((r) => (
              <tr key={r.id} className="hover:bg-sand/30">
                <td className="px-4 py-3">
                  <Link to={`/customers/${r.customer_id}`} className="font-medium hover:underline">
                    {r.customer_name}
                  </Link>
                </td>
                <td className="px-4 py-3">{r.note}</td>
                <td className="px-4 py-3">{r.due_date}</td>
                <td className="px-4 py-3">
                  {r.done ? (
                    <span className="text-moss">Done</span>
                  ) : r.due_date < today ? (
                    <span className="text-clay">Overdue</span>
                  ) : (
                    <span className="text-ink/50">Upcoming</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {!r.done && (
                    <button
                      className="text-xs text-moss hover:underline"
                      onClick={() => api.markReminderDone(r.id).then(load)}
                    >
                      Mark done
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {reminders.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink/40">
                  No reminders yet. Set one from a customer's page.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
