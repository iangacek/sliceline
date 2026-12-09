const { onValueCreated } = require("firebase-functions/v2/database");
const { defineSecret } = require("firebase-functions/params");
const logger = require("firebase-functions/logger");
const nodemailer = require("nodemailer");

// Set these once with:
//   firebase functions:secrets:set GMAIL_EMAIL
//   firebase functions:secrets:set GMAIL_APP_PASSWORD
const gmailEmail = defineSecret("GMAIL_EMAIL");
const gmailAppPassword = defineSecret("GMAIL_APP_PASSWORD");

const APP_NAME = "Sliceline";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatPrice(price) {
  return Number(price || 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function describeItem({ name, toppings, choice }) {
  const extras = [choice, ...(toppings || [])].filter(Boolean);
  return extras.length ? `${name} (${extras.join(", ")})` : name;
}

function buildOrderEmail(order) {
  const items = Array.isArray(order.order) ? order.order : [];
  const total = items.reduce((sum, item) => sum + Number(item.price || 0), 0);

  const rows = items
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.quantity)}</td>
          <td>${escapeHtml(describeItem(item))}</td>
          <td style="text-align:right">${formatPrice(item.price)}</td>
        </tr>`
    )
    .join("");

  const html = `
    <table style="width:500px; margin:auto">
      <tr>
        <th colspan="3" style="text-align:left">
          Hi ${escapeHtml(order.displayName)}, here's confirmation of your order.
        </th>
      </tr>
      ${rows}
      <tr>
        <td></td>
        <td><strong>Subtotal (before tax)</strong></td>
        <td style="text-align:right"><strong>${formatPrice(total)}</strong></td>
      </tr>
    </table>`;

  const text = [
    `Hi ${order.displayName}, here's confirmation of your order.`,
    "",
    ...items.map(
      (item) => `${item.quantity} x ${describeItem(item)}  ${formatPrice(item.price)}`
    ),
    "",
    `Subtotal (before tax): ${formatPrice(total)}`,
  ].join("\n");

  return {
    to: order.email,
    subject: `Your order from ${APP_NAME}`,
    html,
    text,
  };
}

exports.sendUserEmail = onValueCreated(
  {
    ref: "/orders/{pushId}",
    secrets: [gmailEmail, gmailAppPassword],
  },
  async (event) => {
    const order = event.data.val();
    if (!order || !order.email) {
      logger.warn("Order has no email address; skipping.", {
        pushId: event.params.pushId,
      });
      return;
    }

    const transport = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailEmail.value(),
        pass: gmailAppPassword.value(),
      },
    });

    await transport.sendMail({
      from: `${APP_NAME} <${gmailEmail.value()}>`,
      ...buildOrderEmail(order),
    });
    logger.info("Order email sent.", { pushId: event.params.pushId });
  }
);

exports.buildOrderEmail = buildOrderEmail;
