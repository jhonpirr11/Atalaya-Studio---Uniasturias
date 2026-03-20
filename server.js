const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const CONTACTS_FILE = path.join(DATA_DIR, 'messages.json');

async function ensureDataFolder() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.access(CONTACTS_FILE);
  } catch (err) {
    // Si no existe el archivo, se crea con estructura inicial.
    if (err.code === 'ENOENT') {
      await fs.writeFile(CONTACTS_FILE, JSON.stringify([], null, 2), 'utf-8');
    }
  }
}

async function loadMessages() {
  const raw = await fs.readFile(CONTACTS_FILE, 'utf-8');
  return JSON.parse(raw);
}

async function saveMessages(messages) {
  await fs.writeFile(CONTACTS_FILE, JSON.stringify(messages, null, 2), 'utf-8');
}

app.use(morgan('dev'));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Servir los archivos estáticos de la app (index.html, css, js, etc.)
app.use(express.static(path.join(__dirname)));

// Healthcheck
app.get('/api/ping', (req, res) => {
  res.json({ ok: true, timestamp: Date.now() });
});

// Endpoint para recibir los mensajes de contacto
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Faltan campos obligatorios (name, email, message).' });
  }

  const newMessage = {
    id: Date.now(),
    name: String(name).trim(),
    email: String(email).trim(),
    subject: String(subject || '').trim(),
    message: String(message).trim(),
    createdAt: new Date().toISOString(),
    userAgent: req.get('User-Agent') || null,
    ip: req.ip
  };

  try {
    await ensureDataFolder();
    const messages = await loadMessages();
    messages.push(newMessage);
    await saveMessages(messages);

    return res.json({ success: true, message: 'Mensaje recibido correctamente.', data: newMessage });
  } catch (error) {
    console.error('Error al guardar mensaje:', error);
    return res.status(500).json({ success: false, error: 'Error interno al guardar el mensaje.' });
  }
});

// Obtener los mensajes almacenados
app.get('/api/messages', async (req, res) => {
  try {
    await ensureDataFolder();
    const messages = await loadMessages();
    res.json({ success: true, messages });
  } catch (error) {
    console.error('Error al leer mensajes:', error);
    res.status(500).json({ success: false, error: 'No se pudieron cargar los mensajes.' });
  }
});

// Fallback: servir index.html para rutas no reconocidas 
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor Express iniciado en http://localhost:${PORT}`);
});
