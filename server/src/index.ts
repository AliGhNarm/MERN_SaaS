import http from 'http';
import app from './app';
import { env } from './config/env';
import { initSocketIO } from './sockets/io';

const server = http.createServer(app);
initSocketIO(server);

server.listen(env.PORT, () => {
  console.log(`✨ Maison Éclat API & Live Socket Gateway listening on http://localhost:${env.PORT}`);
});
