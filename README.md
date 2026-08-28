# Retainer — WhatsApp-Based CRM for Small Businesses

Turns messy WhatsApp order chats into organized customer records: names,
orders, payments, pending balances, and follow-up reminders — all in one
simple dashboard.

This is a **working MVP** built entirely with free, open-source tools —
no paid APIs, no API keys, no cloud services required. Everything runs
on your own laptop.

## What's inside

```
retainer/
├── backend/          Node.js + Express API, SQLite database
│   ├── server.js
│   ├── db.js                 (schema, auto-created on first run)
│   ├── routes/                customers, orders, payments, reminders,
│   │                           chat-import, reports
│   └── utils/chatParser.js    rule-based WhatsApp chat parser (no AI API needed)
└── frontend/         React + Vite + Tailwind dashboard
    └── src/pages/     Dashboard, Customers, CustomerDetail, ChatImport, Reminders
```

## Why these choices (and how it maps to the original plan)

The original plan specified PostgreSQL and a Python AI/NLP service. For a
runnable MVP with **zero paid services and zero setup friction**, this
build uses:

- **SQLite** instead of PostgreSQL — no database server to install; the
  database is just a file (`backend/data/retainer.db`) created
  automatically the first time you run the backend. It uses Node's
  **built-in** `node:sqlite` module, so there's nothing to compile —
  this avoids the native-binding/build-tools issues that packages like
  `better-sqlite3` run into on Windows. Swapping to Postgres later only
  means changing `db.js` — the rest of the app (routes, frontend)
  doesn't need to change.
- **A rule-based JavaScript parser** instead of a paid AI/NLP API — it
  reads an exported WhatsApp chat, finds the customer, and pulls out
  order details, amounts (Rs/PKR), and payment mentions using patterns
  and keywords. It works fully offline and costs nothing. This is the
  natural place to later plug in a free local model (e.g. via Ollama) or
  a paid AI API if you want smarter extraction — the parser function has
  a single, well-defined input/output so it's a drop-in replacement.
- **Chat export parsing** for the MVP instead of the live WhatsApp
  Business API, exactly as the original plan scoped for phase one (the
  Business API needs Meta business verification and approval, which
  takes time and isn't needed to prove out the product).

## Requirements

- **Node.js 22.5 or newer** (includes npm) — needed for the built-in
  SQLite support. Download free from https://nodejs.org. If `node -v`
  shows anything older than 22.5, install a newer version first.
- That's it. No database server, no Python, no paid accounts, no
  compiler/build tools.

Check you have Node installed:
```bash
node -v
npm -v
```

## How to run it

### 1. Start the backend (API + database)

```bash
cd backend
npm install
npm start
```

You should see:
```
Retainer backend running on http://localhost:5000
```

The SQLite database file is created automatically at
`backend/data/retainer.db` the first time this runs. Leave this terminal
window open.

### 2. Start the frontend (in a **new** terminal window)

```bash
cd frontend
npm install
npm run dev
```

You should see a local URL, typically:
```
Local:   http://localhost:5173/
```

Open that URL in your browser. The frontend automatically talks to the
backend on port 5000 — no configuration needed.

### 3. Try it out

- Go to **Import Chat** in the sidebar and click "Use sample chat" to see
  the WhatsApp-to-customer-record flow in action, or paste a real
  exported chat.
- Go to **Customers** to add records manually, or view/edit any customer
  that came from an import.
- Open a customer to log orders, record payments, and set follow-up
  reminders.
- **Dashboard** shows total collected vs. pending, who owes what, and
  upcoming/overdue follow-ups.

### How to export a real WhatsApp chat to test with

On your phone: open the chat → tap the contact/group name → scroll down
→ **Export Chat** → **Without Media**. This saves a `.txt` file you can
open and paste into the Import Chat page.

## Stopping the app

Press `Ctrl+C` in each terminal window to stop the backend and frontend.

## Resetting the data

To start fresh, stop the backend and delete `backend/data/retainer.db`
(and the `-wal`/`-shm` files next to it if present). It will be
recreated empty the next time you run `npm start`.

## API overview (for the mentor / technical reference)

All endpoints are under `http://localhost:5000/api`:

| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/customers` | list / create customers |
| GET/PUT/DELETE | `/customers/:id` | view (with orders, payments, reminders) / edit / delete |
| POST | `/orders` | log an order against a customer |
| POST | `/payments` | record a payment against a customer |
| GET/POST | `/reminders` | list / create follow-up reminders |
| PUT | `/reminders/:id/done` | mark a reminder complete |
| POST | `/chat-import/parse` | paste raw chat text → get back a draft extraction |
| POST | `/chat-import/:id/confirm` | confirm the (possibly edited) draft → creates real records |
| GET | `/reports/summary` | dashboard totals, pending list, reminders |

## Roadmap beyond this MVP (matches the original plan's "future" items)

- **WhatsApp Business API integration** — replace manual chat export with
  live message ingestion, so records update automatically as customers
  message in. Needs Meta Business verification.
- **Smarter extraction** — swap the rule-based parser for a local LLM
  (free, via [Ollama](https://ollama.com)) or a hosted AI API, for
  chats that don't follow predictable patterns or mix Urdu/English/Roman
  Urdu heavily.
- **Multi-user accounts & auth** — currently single-business, no login.
- **Subscription/billing layer** — for the SaaS pricing model mentioned
  in the pitch.
- **Move SQLite → PostgreSQL** — for multi-device sync and scale, once
  there's a hosting budget.

## Notes for mentor feedback / testing with real businesses

- The parser is intentionally conservative: it never auto-saves a
  customer record — it always shows a **draft for the owner to review
  and edit** before confirming, so incorrect guesses never silently
  corrupt data.
- Everything is local-first right now (SQLite file on one machine), which
  is fine for testing the concept with a handful of pilot businesses
  before investing in cloud hosting and multi-device sync.
