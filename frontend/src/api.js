const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // customers
  getCustomers: () => request("/customers"),
  getCustomer: (id) => request(`/customers/${id}`),
  createCustomer: (data) => request("/customers", { method: "POST", body: JSON.stringify(data) }),
  updateCustomer: (id, data) => request(`/customers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCustomer: (id) => request(`/customers/${id}`, { method: "DELETE" }),

  // orders
  createOrder: (data) => request("/orders", { method: "POST", body: JSON.stringify(data) }),
  updateOrder: (id, data) => request(`/orders/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteOrder: (id) => request(`/orders/${id}`, { method: "DELETE" }),

  // payments
  createPayment: (data) => request("/payments", { method: "POST", body: JSON.stringify(data) }),
  deletePayment: (id) => request(`/payments/${id}`, { method: "DELETE" }),

  // reminders
  getReminders: () => request("/reminders"),
  createReminder: (data) => request("/reminders", { method: "POST", body: JSON.stringify(data) }),
  markReminderDone: (id) => request(`/reminders/${id}/done`, { method: "PUT" }),
  deleteReminder: (id) => request(`/reminders/${id}`, { method: "DELETE" }),

  // chat import
  parseChat: (data) => request("/chat-import/parse", { method: "POST", body: JSON.stringify(data) }),
  confirmChatImport: (id, data) => request(`/chat-import/${id}/confirm`, { method: "POST", body: JSON.stringify(data) }),

  // reports
  getSummary: () => request("/reports/summary"),
};
