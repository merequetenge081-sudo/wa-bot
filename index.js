const { Client } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const client = new Client();

client.on('qr', qr => {
  console.log('Escanea este QR con tu WhatsApp 📱');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log('✅ Cliente de WhatsApp conectado');
});

// 👉 Ruta para enviar mensajes desde la web
app.post('/send', async (req, res) => {
  const { number, message } = req.body;
  if (!number || !message) {
    return res.status(400).json({ error: 'Faltan datos: number o message' });
  }

  const formattedNumber = number.includes('@c.us') ? number : `${number}@c.us`;
  try {
    await client.sendMessage(formattedNumber, message);
    res.json({ success: true, message: 'Mensaje enviado correctamente ✅' });
  } catch (err) {
    console.error('❌ Error enviando mensaje:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

client.initialize();

// � Añadimos un endpoint adicional compatible con el snippet solicitado
// Mantener express.json() es suficiente, pero también aceptamos body-parser si alguien lo usa.
const bodyParser = require('body-parser');
app.use(bodyParser.json());

// Alias con el nombre solicitado '/send-message'
app.post('/send-message', async (req, res) => {
  const { phone, message } = req.body;

  if (!phone || !message) {
    return res.status(400).json({ error: 'Faltan parámetros' });
  }

  try {
    const chatId = phone.includes('@c.us') ? phone : `${phone}@c.us`;
    await client.sendMessage(chatId, message);
    res.json({ success: true, message: 'Mensaje enviado correctamente ✅' });
  } catch (error) {
    console.error('❌ Error enviando mensaje:', error);
    res.status(500).json({ error: 'Error al enviar mensaje' });
  }
});

// �🚀 Servidor API para recibir peticiones desde tu web (escuchar en 3001 como pediste)
const PORT = 3001;
app.listen(PORT, () => console.log(`📡 Bot escuchando en http://localhost:${PORT}`));