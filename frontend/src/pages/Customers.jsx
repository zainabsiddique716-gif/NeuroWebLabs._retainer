import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", notes: "" });
  const [query, setQuery] = useState("");

  const load = () => api.getCustomers().then(setCustomers).catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    await api.createCustomer(form);
    setForm({ name: "", phone: "", notes: "" });
    setShowForm(false);
    load();
  }

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      (c.phone || "").includes(query)
  );

  return (
    <div>
      <header className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="label">All records</p>
          <h1 className="font-display text-3xl mt-1">Customers</h1>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Cancel" : "+ Add customer"}
        </button>
      </header>

      {showForm && (
        <form onSubmit={handleCreate} className="card p-5 mb-6 grid md:grid-cols-3 gap-3">
          <input
            className="input"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            className="input"
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <input
            className="input"
            placeholder="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <button type="submit" className="btn-primary md:col-span-3 justify-self-start">
            Save customer
          </button>
        </form>
      )}

      <input
        className="input mb-4 max-w-sm"
        placeholder="Search by name or phone…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {error && <p className="text-clay mb-4">{error}</p>}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand/60 text-left text-ink/60">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Orders total</th>
              <th className="px-4 py-3 font-medium">Pending</th>
              <th className="px-4 py-3 font-medium">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-sand/30">
                <td className="px-4 py-3">
                  <Link to={`/customers/${c.id}`} className="font-medium hover:underline">
                    {c.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-ink/70">{c.phone || "—"}</td>
                <td className="px-4 py-3">Rs {c.orders_total.toLocaleString()}</td>
                <td className={`px-4 py-3 font-medium ${c.pending > 0 ? "text-clay" : "text-moss"}`}>
                  Rs {c.pending.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-ink/50 capitalize">{c.source.replace("_", " ")}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink/40">
                  No customers yet. Add one, or import a WhatsApp chat.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
