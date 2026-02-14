const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const server = require('http').createServer(app);
const io = require('socket.io')(server);

let users = {}; // { socketId: {name, lat, lon} }
let nextUserNumber = 1;

io.on('connection', socket => {
  console.log('A user connected:', socket.id);

  // Assign a User number automatically
  const userName = 'User ' + nextUserNumber++;
  users[socket.id] = { name: userName, lat: 0, lon: 0 };

  // When the client sends new coordinates
  socket.on('updateLocation', coords => {
    if (users[socket.id]) {
      users[socket.id].lat = coords.lat;
      users[socket.id].lon = coords.lon;
    }
  });

  // Send the live list to everyone every second
  const interval = setInterval(() => {
    io.emit('liveUsers', Object.values(users));
  }, 1000);

  // When user disconnects (closes page)
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    delete users[socket.id];
    clearInterval(interval);
    io.emit('liveUsers', Object.values(users)); // update list immediately
  });
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));
