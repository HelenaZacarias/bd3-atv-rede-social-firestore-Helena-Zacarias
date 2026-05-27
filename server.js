const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const db = require('./firebase');

const app = express();

const server = http.createServer(app);

const io = new Server(server);

// EJS
app.set('view engine', 'ejs');

app.set('views', path.join(__dirname, 'views'));

// PUBLIC
app.use(express.static(path.join(__dirname, 'public')));

// ROTA PRINCIPAL
app.get('/', async (req, res) => {

    res.render('index');

});

// SOCKET.IO
io.on('connection', async (socket) => {

    console.log('Usuário conectado');

    // BUSCAR POSTS
    let messages = [];

    const snapshot = await db.collection('posts').get();

    snapshot.forEach((doc) => {
        messages.push(doc.data());
    });

    socket.emit('previousMessages', messages);

    // NOVO POST
    socket.on('sendMessage', async (data) => {

        await db.collection('posts').add({
            titulo: data.titulo,
            post: data.post,
            createdAt: new Date()
        });

        io.emit('receivedMessage', data);

    });

});

// SERVIDOR
server.listen(3000, () => {
    console.log('Servidor rodando em http://localhost:3000');
    console.log('Servidor rodando...');
});