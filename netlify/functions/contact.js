const fs = require('fs');
const path = require('path');

// Esta funcion s eejcutara en un entorno serverless (Netlify Functions), por lo que no tenemos acceso a un sistema de archivos persistente
//se guardardan los mensajes en un archivo temporal durante la ejecución de la función.
const STORAGE_PATH = '/tmp/messages.json';

function loadMessages() {
  try {
    const raw = fs.readFileSync(STORAGE_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function saveMessages(messages) {
  try {
    fs.writeFileSync(STORAGE_PATH, JSON.stringify(messages, null, 2), 'utf-8');
  } catch (err) {
    // Ignorar errores de escritura en /tmp
  }
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ success: false, error: 'Método no permitido' }),
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch (err) {
    return {
      statusCode: 400,
      body: JSON.stringify({ success: false, error: 'JSON inválido' }),
    };
  }

  const { name, email, subject, message } = payload || {};
  if (!name || !email || !message) {
    return {
      statusCode: 400,
      body: JSON.stringify({ success: false, error: 'Faltan campos obligatorios (name, email, message).' }),
    };
  }

  const entry = {
    id: Date.now(),
    name: String(name).trim(),
    email: String(email).trim(),
    subject: String(subject || '').trim(),
    message: String(message).trim(),
    createdAt: new Date().toISOString(),
  };

  const messages = loadMessages();
  messages.push(entry);
  saveMessages(messages);

  return {
    statusCode: 200,
    body: JSON.stringify({ success: true, message: 'Mensaje recibido correctamente.', data: entry }),
  };
};
