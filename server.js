const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');


const PORT = 3000;


const server = http.createServer((req, res) => {
// Serve index.html for any request (very small static server)
let filePath = path.join(__dirname, 'index.html');
fs.readFile(filePath, (err, data) => {
if (err) {
res.writeHead(500);
res.end('Error al leer index.html');
return;
}
res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
res.end(data);
});
});


const wss = new WebSocket.Server({ server });


// We'll pair clients: when two clients are connected, they are peers.
let clients = [];


wss.on('connection', (ws) => {
clients.push(ws);
console.log('Cliente conectado. Total:', clients.length);


// Clean up on close
ws.on('close', () => {
clients = clients.filter(c => c !== ws);
console.log('Cliente desconectado. Total:', clients.length);
});


ws.on('message', (message) => {
// Forward any message to the other peer (if present)
try {
const parsed = JSON.parse(message);
// For debugging
console.log('Mensaje recibido:', parsed.type || 'unknown');
} catch (e) {
console.log('Mensaje no-JSON recibido');
}
// Find the other client
const other = clients.find(c => c !== ws);
if (other && other.readyState === WebSocket.OPEN) {
other.send(message);
}
});
});


server.listen(PORT, () => {
console.log(`Servidor HTTP+WebSocket escuchando en http://localhost:${PORT}`);
});