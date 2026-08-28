/**
 * Rule-based WhatsApp chat parser.
 * No paid AI API needed - uses regex + keyword heuristics to turn a raw
 * exported WhatsApp chat (.txt) into a draft customer record the business
 * owner can review and confirm.
 *
 * Supports the standard WhatsApp export line format:
 *   12/08/2026, 10:15 AM - Sender Name: message text
 *   [12/08/2026, 10:15:03 AM] Sender Name: message text
 */

const LINE_REGEX =
  /^\[?(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?\s?[APap][Mm]?)\]?\s*-?\s*([^:]+):\s(.*)$/;

const AMOUNT_REGEX = /(?:rs\.?|pkr|rupees)\s*[:\-]?\s*([\d,]+)|([\d,]{3,})\s*(?:rs\.?|pkr|\/-)/gi;

const ORDER_KEYWORDS = [
  "order", "stitch", "stitching", "size", "design", "fabric", "dress",
  "suit", "booking", "appointment", "delivery", "ready", "measurement",
];

const PAYMENT_KEYWORDS = [
  "paid", "advance", "payment", "due", "baaki", "remaining", "received",
  "transfer", "cash", "easypaisa", "jazzcash", "bill", "invoice",
];

const DATE_HINT_REGEX = /\b(\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?)\b/;

function parseAmount(text) {
  const amounts = [];
  let match;
  AMOUNT_REGEX.lastIndex = 0;
  while ((match = AMOUNT_REGEX.exec(text)) !== null) {
    const raw = (match[1] || match[2] || "").replace(/,/g, "");
    const num = parseInt(raw, 10);
    if (!Number.isNaN(num)) amounts.push(num);
  }
  return amounts;
}

function containsAny(text, keywords) {
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k));
}

/**
 * @param {string} rawText - full exported chat text
 * @param {string} ownerName - the business owner's display name in the chat,
 *   so their own messages are excluded from "customer" detection.
 */
function parseWhatsAppChat(rawText, ownerName = "") {
  const lines = rawText.split(/\r?\n/);
  const messages = [];
  let current = null;

  for (const line of lines) {
    const m = LINE_REGEX.exec(line.trim());
    if (m) {
      if (current) messages.push(current);
      current = { date: m[1], time: m[2], sender: m[3].trim(), text: m[4] };
    } else if (current) {
      // continuation of a multi-line message
      current.text += " " + line.trim();
    }
  }
  if (current) messages.push(current);

  const ownerLower = ownerName.trim().toLowerCase();
  const senderCounts = {};
  messages.forEach((m) => {
    if (!ownerLower || m.sender.toLowerCase() !== ownerLower) {
      senderCounts[m.sender] = (senderCounts[m.sender] || 0) + 1;
    }
  });

  // Assume the most frequent non-owner sender is the customer
  const customerName =
    Object.entries(senderCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "Unknown Customer";

  const orderLines = [];
  const paymentLines = [];
  const allAmounts = [];
  const datesMentioned = new Set();

  messages.forEach((m) => {
    const isOrder = containsAny(m.text, ORDER_KEYWORDS);
    const isPayment = containsAny(m.text, PAYMENT_KEYWORDS);
    const amounts = parseAmount(m.text);
    if (amounts.length) allAmounts.push(...amounts);

    if (isOrder) {
      orderLines.push({ date: m.date, time: m.time, sender: m.sender, text: m.text, amounts });
    }
    if (isPayment) {
      paymentLines.push({ date: m.date, time: m.time, sender: m.sender, text: m.text, amounts });
    }
    const dm = DATE_HINT_REGEX.exec(m.text);
    if (dm) datesMentioned.add(dm[1]);
  });

  const totalOrderAmount = orderLines
    .flatMap((l) => l.amounts)
    .reduce((a, b) => Math.max(a, b), 0); // largest mentioned amount is usually the order total

  const totalPaid = paymentLines
    .filter((l) => /paid|advance|received|transfer|cash/i.test(l.text))
    .flatMap((l) => l.amounts)
    .reduce((a, b) => a + b, 0);

  const phoneMatch = rawText.match(/(?:\+92|0)\d{9,10}/);

  return {
    customer: {
      name: customerName,
      phone: phoneMatch ? phoneMatch[0] : "",
      source: "whatsapp_import",
    },
    order_draft: {
      description: orderLines.map((l) => l.text).slice(0, 5).join(" | ") || "",
      amount: totalOrderAmount || 0,
      order_date: orderLines[0]?.date || messages[0]?.date || null,
    },
    payment_draft: {
      amount_paid_detected: totalPaid,
      amount_pending_estimate: Math.max(totalOrderAmount - totalPaid, 0),
    },
    evidence: {
      order_lines: orderLines,
      payment_lines: paymentLines,
      dates_mentioned: Array.from(datesMentioned),
      total_messages_parsed: messages.length,
    },
  };
}

module.exports = { parseWhatsAppChat };
