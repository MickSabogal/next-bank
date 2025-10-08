// ================= DEPENDENCIAS =================
const express = require('express');
const next = require('next');
const cors = require('cors');
const fs = require('fs');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');

// ================= CONFIGURACIÓN =================
const dev = process.env.NODE_ENV !== 'production';
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(cookieParser());

// ================= LOGIN SIMPLE =================
const LOGIN_USER = { username: 'admin', password: '1234' }; // usuario y contraseña fijos

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (username === LOGIN_USER.username && password === LOGIN_USER.password) {
        // Guardamos sesión simple en cookie (expira en 1 hora)
        res.cookie('loggedIn', true, { httpOnly: true, maxAge: 3600000 });
        return res.json({ message: 'Login exitoso' });
    } else {
        return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }
});

app.post('/api/logout', (req, res) => {
    res.clearCookie('loggedIn');
    res.json({ message: 'Logout exitoso' });
});

// Middleware para proteger rutas de tarjetas
function checkLogin(req, res, nextMiddleware) {
    if (req.cookies.loggedIn) {
        nextMiddleware();
    } else {
        res.status(401).json({ error: 'No autorizado' });
    }
}

// ================= BASE DE DATOS =================
const CARDS_FILE = './db.json';

function cargarCards() {
    if (!fs.existsSync(CARDS_FILE)) return [];
    const data = JSON.parse(fs.readFileSync(CARDS_FILE, 'utf-8'));
    return data.cards || [];
}

function guardarCards(cards) {
    fs.writeFileSync(CARDS_FILE, JSON.stringify({ cards }, null, 2));
}

// ================= RUTAS DE TARJETAS =================
app.get('/api/cards', checkLogin, (req, res) => {
    res.json(cargarCards());
});

app.post('/api/cards', checkLogin, (req, res) => {
    const { title, color, content } = req.body;
    const cards = cargarCards();
    const nuevaCard = { id: Date.now(), title, color, content };
    cards.push(nuevaCard);
    guardarCards(cards);
    res.status(201).json(nuevaCard);
});

app.put('/api/cards/:id', checkLogin, (req, res) => {
    const cards = cargarCards();
    const index = cards.findIndex(c => c.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Tarjeta no encontrada' });
    cards[index] = { ...cards[index], ...req.body };
    guardarCards(cards);
    res.json(cards[index]);
});

app.delete('/api/cards/:id', checkLogin, (req, res) => {
    let cards = cargarCards();
    const index = cards.findIndex(c => c.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Tarjeta no encontrada' });
    cards.splice(index, 1);
    guardarCards(cards);
    res.json({ message: 'Tarjeta eliminada con éxito' });
});

// ================= NEXT.JS =================
app.use((req, res) => handle(req, res));

// ================= INICIO DEL SERVIDOR =================
const PORT = process.env.PORT || 3000;
nextApp.prepare().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
        console.log(`📡 Login simple y CRUD de tarjetas listo`);
    });
});
