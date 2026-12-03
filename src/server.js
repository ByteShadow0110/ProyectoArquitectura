const app = require('./app');
const { port } = require('./config/env');
const server = app.listen(port, () => console.log(`RefaccionesMX en http://localhost:${port}`));

// Cierre ordenado (docker stop / reinicios): termina las peticiones en curso y cierra el pool de la BD.
function shutdown() {
  server.close(() => require('./config/db').pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
