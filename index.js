import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import qrcode from 'qrcode-terminal';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';

// Configura el cliente con autenticación local para no escanear QR cada vez
const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  }
});

client.on('qr', (qr) => {
    console.log('📱 Escanea este código QR con tu WhatsApp:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ Cliente conectado y listo');
    
    // Opcional: Enviar mensaje de confirmación cuando esté listo
    // const numero = '573203725182@c.us'; // Reemplaza con tu número
    // client.sendMessage(numero, 'Hola 👋 ¡Tu bot de WhatsApp está conectado correctamente!');
});

client.on('authenticated', () => {
    console.log('🔑 Autenticación exitosa');
});

client.on('auth_failure', () => {
    console.log('❌ Error de autenticación');
});

client.on('disconnected', (reason) => {
    console.log('🔌 Cliente desconectado:', reason);
});

client.initialize();

// --- Express API para recibir peticiones de envío desde el servidor principal
const app = express();
app.use(cors());
app.use(bodyParser.json());

// Endpoint de salud
app.get('/', (req, res) => {
    res.json({ 
        status: 'Bot funcionando', 
        message: 'WhatsApp Bot API está activa',
        endpoints: {
            send: 'POST /send',
            health: 'GET /'
        }
    });
});

// Endpoint para verificar estado del bot
app.get('/status', (req, res) => {
    const isReady = client.info ? true : false;
    res.json({ 
        ready: isReady,
        status: isReady ? 'Conectado' : 'Desconectado'
    });
});

// Acepta tanto { numero, mensaje } como { numero, mensaje }
app.post('/send', async (req, res) => {
    const { numero, mensaje, number, message } = req.body;
    const toNumber = numero || number;
    const text = mensaje || message;

    if (!toNumber || !text) {
        return res.status(400).json({ 
            success: false,
            error: 'Faltan parámetros: se requiere numero/number y mensaje/message' 
        });
    }

    // Verificar si el cliente está listo
    if (!client.info) {
        return res.status(503).json({ 
            success: false, 
            error: 'Bot no está conectado a WhatsApp. Escanea el QR primero.' 
        });
    }

    try {
        const chatId = toNumber.includes('@c.us') ? toNumber : `${toNumber}@c.us`;
        await client.sendMessage(chatId, text);
        return res.json({ 
            success: true, 
            message: 'Mensaje enviado correctamente',
            to: chatId
        });
    } catch (err) {
        console.error('❌ Error enviando mensaje desde /send:', err);
        return res.status(500).json({ 
            success: false, 
            error: err.message 
        });
    }
});

const BOT_PORT = process.env.BOT_PORT || 3001; // Cambiado de 3000 a 3001
app.listen(BOT_PORT, () => {
    console.log(`📡 Bot escuchando en puerto ${BOT_PORT}`);
    console.log(`🌐 Health check: http://localhost:${BOT_PORT}/`);
    console.log(`📊 Status: http://localhost:${BOT_PORT}/status`);
});