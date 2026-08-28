import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

const SAMPLE = `12/08/2026, 10:15 AM - Sara Ahmed: Hi I want to order a bridal dress
12/08/2026, 10:16 AM - Boutique Owner: Sure, what size and design?
12/08/2026, 10:20 AM - Sara Ahmed: Size medium, red color, price Rs 15000
12/08/2026, 10:21 AM - Boutique Owner: ok noted, delivery in 10 days
13/08/2026, 5:00 PM - Sara Ahmed: I paid advance Rs 5000 via easypaisa
13/08/2026, 5:02 PM - Boutique Owner: received thanks`;

export default function ChatImport() {
  const navigate = useNavigate();
  const [rawText, setRawText] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [importId, setImportId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleParse(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.parseChat({ raw_text: rawText, owner_name: ownerName });
      setImportId(res.import_id);
      setDraft(res.extracted);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await api.confirmChatImport(importId, {
        customer: draft.customer,
        order: draft.order_draft,
        payment: { amount: draft.payment_draft.amount_paid_detected },
      });
      navigate(`/customers/${res.customer_id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  function updateDraft(path, value) {
    setDraft((d) => {
      const copy = structuredClone(d);
      const keys = path.split(".");
      let obj = copy;
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
      obj[keys[keys.length - 1]] = value;
      return copy;
    });
  }

  return (
    <div>
      <header className="mb-6">
        <p className="label">From chat to record</p>
        <h1 className="font-display text-3xl mt-1">Import a WhatsApp chat</h1>
        <p className="text-ink/60 text-sm mt-2 max-w-xl">
          Export a chat from WhatsApp (Chat → More → Export chat → without media), paste the text
          below, and Retainer will draft a customer, order, and payment record for you to review.
        </p>
      </header>

      {!draft && (
        <form onSubmit={handleParse} className="card p-5 space-y-3">
          <div>
            <label className="label">Your name as it appears in the chat (optional)</label>
            <input
              className="input mt-1"
              placeholder="e.g. Boutique Owner"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="label">Pasted chat text</label>
              <button
                type="button"
                className="text-xs text-moss hover:underline"
                onClick={() => setRawText(SAMPLE)}
              >
                Use sample chat
              </button>
            </div>
            <textarea
              className="input mt-1 h-56 font-mono text-xs"
              placeholder="Paste exported WhatsApp chat here…"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-clay text-sm">{error}</p>}
          <button className="btn-primary" disabled={loading}>
            {loading ? "Reading chat…" : "Extract details"}
          </button>
        </form>
      )}

      {draft && (
        <form onSubmit={handleConfirm} className="space-y-6">
          <div className="card p-5">
            <h2 className="font-display text-lg mb-3">Review the draft</h2>
            <p className="text-xs text-ink/50 mb-4">
              Parsed {draft.evidence.total_messages_parsed} messages. Edit anything before saving.
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-ink/70">Customer</p>
                <input
                  className="input"
                  value={draft.customer.name}
                  onChange={(e) => updateDraft("customer.name", e.target.value)}
                  placeholder="Customer name"
                />
                <input
                  className="input"
                  value={draft.customer.phone}
                  onChange={(e) => updateDraft("customer.phone", e.target.value)}
                  placeholder="Phone"
                />
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-ink/70">Order</p>
                <textarea
                  className="input h-20 text-xs"
                  value={draft.order_draft.description}
                  onChange={(e) => updateDraft("order_draft.description", e.target.value)}
                  placeholder="Order description"
                />
                <input
                  className="input"
                  type="number"
                  value={draft.order_draft.amount}
                  onChange={(e) => updateDraft("order_draft.amount", Number(e.target.value))}
                  placeholder="Order amount (Rs)"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="card p-3 bg-moss/5">
                <p className="label">Payment detected</p>
                <input
                  className="input mt-1"
                  type="number"
                  value={draft.payment_draft.amount_paid_detected}
                  onChange={(e) => updateDraft("payment_draft.amount_paid_detected", Number(e.target.value))}
                />
              </div>
              <div className="card p-3 bg-clay/5">
                <p className="label">Estimated pending</p>
                <p className="font-display text-xl mt-1 text-clay">
                  Rs {Math.max(draft.order_draft.amount - draft.payment_draft.amount_paid_detected, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <details className="card p-5">
            <summary className="cursor-pointer text-sm font-semibold text-ink/70">
              Show matched lines from the chat ({draft.evidence.order_lines.length + draft.evidence.payment_lines.length})
            </summary>
            <ul className="mt-3 space-y-1 text-xs text-ink/60">
              {[...draft.evidence.order_lines, ...draft.evidence.payment_lines].map((l, i) => (
                <li key={i}>
                  <span className="text-ink/40">{l.date} {l.time} — {l.sender}:</span> {l.text}
                </li>
              ))}
            </ul>
          </details>

          {error && <p className="text-clay text-sm">{error}</p>}

          <div className="flex gap-3">
            <button type="submit" className="btn-primary">
              Save as customer record
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setDraft(null);
                setImportId(null);
              }}
            >
              Start over
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
