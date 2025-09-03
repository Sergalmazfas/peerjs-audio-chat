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

const trainingCallConfig = require('./training-call/server/config');

// Роутинг для страницы training-call (должен быть выше статики)
app.get('/training-call', (req, res) => {
  res.sendFile(path.join(__dirname, 'training-call', 'views', 'index.html'));
});

// Конфигурация для training-call
app.get('/training-call/config', (req, res) => {
  res.json({
    peer: {
      host: req.hostname,
      port: process.env.PORT || 8080,
      path: trainingCallConfig.peerPath,
      secure: req.protocol === 'https',
      iceServers: trainingCallConfig.iceServers,
      mode: trainingCallConfig.mode
    }
  });
});

// Статические файлы для training-call
app.use('/training-call', express.static(path.join(__dirname, 'training-call', 'public')));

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
