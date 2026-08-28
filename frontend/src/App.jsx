import { Routes, Route, NavLink } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import Customers from "./pages/Customers.jsx";
import CustomerDetail from "./pages/CustomerDetail.jsx";
import ChatImport from "./pages/ChatImport.jsx";
import Reminders from "./pages/Reminders.jsx";

const navItems = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/customers", label: "Customers" },
  { to: "/import", label: "Import Chat" },
  { to: "/reminders", label: "Reminders" },
];

export default function App() {
  return (
    <div className="min-h-screen flex">
      <aside className="w-64 shrink-0 bg-ink text-paper flex flex-col justify-between hidden md:flex">
        <div>
          <div className="px-6 py-7 border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gold flex items-center justify-center text-ink font-display font-bold text-sm">
                R
              </div>
              <span className="font-display text-xl tracking-tight">Retainer</span>
            </div>
            <p className="text-xs text-paper/50 mt-2 leading-relaxed">
              Every order and payment, kept — even after the chat scrolls away.
            </p>
          </div>
          <nav className="px-3 py-4 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? "bg-white/10 text-white" : "text-paper/60 hover:bg-white/5 hover:text-paper"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="px-6 py-5 text-xs text-paper/40 border-t border-white/10">
          MVP build · local data only
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="md:hidden bg-ink text-paper px-4 py-3 flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gold" />
          <span className="font-display">Retainer</span>
        </div>
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/:id" element={<CustomerDetail />} />
            <Route path="/import" element={<ChatImport />} />
            <Route path="/reminders" element={<Reminders />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
