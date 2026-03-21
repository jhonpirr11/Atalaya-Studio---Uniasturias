const express = require("express");
const path = require("path");
const fs = require("fs").promises;
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const Joi = require("joi");
const sanitizeHtml = require("sanitize-html");

const app = express();
const PORT = process.env.PORT || 3000;

// Paths seguros
const DATA_DIR = path.join(__dirname, "data");
const CONTACTS_FILE = path.join(DATA_DIR, "messages.json");

// Rate limiting (100 req/15min por IP)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100,
  message: {
    success: false,
    error: "Demasiadas solicitudes desde esta IP. Intenta en 15 minutos.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Validación Joi
const contactSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required(),
  subject: Joi.string().trim().max(100).allow(""),
  message: Joi.string().trim().min(10).max(2000).required(),
});

// Middleware de seguridad
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://cdn.jsdelivr.net",
          "https://fonts.googleapis.com",
        ],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
        fontSrc: [
          "'self'",
          "https://cdn.jsdelivr.net",
          "https://fonts.gstatic.com",
        ],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "https://api.*"],
      },
    },
  }),
);

app.use(
  cors({
    origin: [
      "https://serene-heliotrope-713bf8.netlify.app",
      "https://atalaya.studio",
      "http://localhost:3000",
    ],
    credentials: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(morgan("combined")); // Más detallado que 'dev'
app.use(express.json({ limit: "50kb" }));
app.use(express.urlencoded({ extended: true, limit: "50kb" }));
app.use(limiter);

// Sanitización input
app.use("/api/", (req, res, next) => {
  if (req.body) {
    req.sanitizedBody = sanitizeFormData(req.body);
  }
  next();
});

function sanitizeFormData(data) {
  const clean = { ...data };
  ["name", "subject"].forEach((key) => {
    if (clean[key])
      clean[key] = sanitizeHtml(clean[key], {
        allowedTags: [],
        allowedAttributes: {},
      });
  });
  ["email", "message"].forEach((key) => {
    if (clean[key]) clean[key] = clean[key].replace(/[<>]/g, "");
  });
  return clean;
}

async function ensureDataFolder() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.access(CONTACTS_FILE);
  } catch (err) {
    if (err.code === "ENOENT") {
      await fs.writeFile(CONTACTS_FILE, JSON.stringify([], null, 2), "utf-8");
    }
  }
}

async function loadMessages() {
  try {
    const raw = await fs.readFile(CONTACTS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function saveMessages(messages) {
  await fs.writeFile(
    CONTACTS_FILE,
    JSON.stringify(messages.slice(-1000), null, 2),
    "utf-8",
  ); // Max 1000 mensajes
}

// Healthcheck seguro
app.get("/api/ping", (req, res) => {
  res.status(200).json({
    success: true,
    timestamp: Date.now(),
    env: process.env.NODE_ENV || "development",
  });
});

// Contacto con validación completa
app.post("/api/contact", async (req, res) => {
  try {
    const { error, value } = contactSchema.validate(
      req.sanitizedBody || req.body,
    );

    if (error) {
      return res.status(400).json({
        success: false,
        error: "Datos inválidos: " + error.details[0].message,
      });
    }

    await ensureDataFolder();
    const messages = await loadMessages();

    const newMessage = {
      id: Date.now(),
      ...value,
      createdAt: new Date().toISOString(),
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get("User-Agent") || "unknown",
      // Honeypot check
      isBot: !!(req.body.honeypot || req.body["g-recaptcha-response"] === ""),
    };

    // Filtrar bots y duplicados
    if (
      newMessage.isBot ||
      messages.some(
        (m) =>
          m.email === newMessage.email &&
          Math.abs(Date.now() - new Date(m.createdAt).getTime()) < 60000,
      )
    ) {
      return res.status(400).json({
        success: false,
        error: "Solicitud inválida",
      });
    }

    messages.push(newMessage);
    await saveMessages(messages);

    // Email notification (placeholder para SendGrid/Mailgun)
    console.log("Nuevo contacto:", newMessage.email);

    res.status(201).json({
      success: true,
      message: "¡Gracias! Te contactaremos pronto.",
      data: { id: newMessage.id },
    });
  } catch (error) {
    console.error("Contact error:", error);
    res.status(500).json({
      success: false,
      error: "Error interno del servidor",
    });
  }
});

// Mensajes (solo admin)
app.get("/api/messages", async (req, res) => {
  const auth = req.headers.authorization;
  if (auth !== `Bearer ${process.env.ADMIN_TOKEN || "secret"}`) {
    return res.status(401).json({ success: false, error: "No autorizado" });
  }

  try {
    await ensureDataFolder();
    const messages = await loadMessages();
    res.json({
      success: true,
      count: messages.length,
      messages: messages.slice(-50),
    });
  } catch (error) {
    console.error("Messages error:", error);
    res.status(500).json({ success: false, error: "Error cargando mensajes" });
  }
});

// SPA fallback
app.get("*", express.static("."), (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: "Endpoint no encontrado" });
});

// Error handler global
app.use((err, req, res) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: "Error interno" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Servidor seguro Atalaya Studio: http://localhost:${PORT}`);
  console.log(`📊 Rate limit: 100 req/15min`);
  console.log(`🔒 Helmet/CORS/Joi habilitados`);
});
