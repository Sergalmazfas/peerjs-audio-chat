const http = require('http');
const express = require('express');
const path = require('path');
const { ExpressPeerServer } = require('peer');

// Создаем Express приложение
const app = express();
const server = http.createServer(app);

// Настройка EJS
app.set('views', path.join(__dirname, 'training-call/views-peerjs'));
app.set('view engine', 'ejs');

// Статические файлы
app.use(express.static(path.join(__dirname, 'training-call/public-peerjs')));

// PeerJS сервер
const peerServer = ExpressPeerServer(server, { 
  path: '/', 
  proxied: true,
  allow_discovery: true
});
app.use('/peerjs', peerServer);

// Роуты training-call
const routes = require('./training-call/server/routes');
app.use('/', routes);

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).send('Something broke!');
});

// Запуск сервера
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`[OK] Server listening on ${PORT}`);
  console.log(`[OK] PeerJS server available at /peerjs`);
});
