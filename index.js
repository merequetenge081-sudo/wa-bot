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

// 🚀 Servidor API para recibir peticiones desde tu web
const PORT = 4000;
app.listen(PORT, () => console.log(`API WhatsApp escuchando en http://localhost:${PORT}`));