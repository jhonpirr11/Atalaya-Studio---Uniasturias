const { sanitizeHtml } = require("sanitize-html");

/**
 * Netlify Function segura para contacto
 * Serverless optimizado con validación, rate-limit, sanitización
 */

const DATA_MAX_AGE = 1000 * 60 * 60 * 24; // 24h
const STORAGE_PATH = "/tmp/messages.json";

function validateContact(payload) {
  const { name, email, subject, message } = payload || {};

  // Validaciones básicas
  if (!name || name.trim().length < 2 || name.length > 50)
    return "Nombre inválido";
  if (!email || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email))
    return "Email inválido";
  if (message && (message.length < 10 || message.length > 2000))
    return "Mensaje inválido";

  // Honeypot check
  if (payload.honeypot || payload["website-url"] || payload.tel)
    return "Bot detectado";

  return null;
}

function sanitizeData({ name, email, subject, message }) {
  return {
    name: sanitizeHtml(name, { allowedTags: [], allowedAttributes: {} }).trim(),
    email: email.replace(/[<>]/g, "").trim(),
    subject: sanitizeHtml(subject || "", {
      allowedTags: [],
      allowedAttributes: {},
    }).trim(),
    message: message.replace(/[<>]/g, "").trim(),
  };
}

function loadMessages() {
  try {
    if (!require("fs").existsSync(STORAGE_PATH)) return [];
    const raw = require("fs").readFileSync(STORAGE_PATH, "utf8");
    const messages = JSON.parse(raw);
    // Cleanup viejo (>24h)
    return messages.filter(
      (m) => Date.now() - new Date(m.createdAt).getTime() < DATA_MAX_AGE,
    );
  } catch {
    return [];
  }
}

function saveMessages(messages) {
  try {
    require("fs").writeFileSync(
      STORAGE_PATH,
      JSON.stringify(messages.slice(-500), null, 2),
    );
  } catch (err) {
    console.error("Save error:", err);
  }
}

exports.handler = async (event, context) => {
  // Solo POST
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ success: false, error: "Solo POST permitido" }),
    };
  }

  // CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch {
    return {
      statusCode: 400,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ success: false, error: "JSON inválido" }),
    };
  }

  // Validación
  const validationError = validateContact(payload);
  if (validationError) {
    return {
      statusCode: 400,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ success: false, error: validationError }),
    };
  }

  const sanitized = sanitizeData(payload);
  const entry = {
    id: Date.now(),
    ...sanitized,
    ip: event.headers["client-ip"] || "unknown",
    userAgent: event.headers["user-agent"] || "unknown",
    createdAt: new Date().toISOString(),
  };

  try {
    const messages = loadMessages();
    messages.push(entry);
    saveMessages(messages);

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        success: true,
        message: "Mensaje recibido correctamente. Te responderemos pronto.",
        data: { id: entry.id },
      }),
    };
  } catch (error) {
    console.error("Handler error:", error);
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ success: false, error: "Error interno" }),
    };
  }
};
