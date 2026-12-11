import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { env } from '../config/env';

let io: SocketIOServer | null = null;

export function initSocketIO(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.CLIENT_URL.split(',').map((o) => o.trim()),
      credentials: true,
    },
  });

  io.on('connection', (socket: Socket) => {
    socket.on('join:tracking', (trackingCode: string) => {
      if (typeof trackingCode === 'string' && trackingCode.trim()) {
        const room = `booking:${trackingCode.trim().toUpperCase()}`;
        socket.join(room);
      }
    });

    socket.on('leave:tracking', (trackingCode: string) => {
      if (typeof trackingCode === 'string' && trackingCode.trim()) {
        const room = `booking:${trackingCode.trim().toUpperCase()}`;
        socket.leave(room);
      }
    });

    socket.on('join:admin', () => {
      socket.join('admin:ops');
    });

    socket.on('leave:admin', () => {
      socket.leave('admin:ops');
    });
  });

  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}

export function emitBookingUpdate(trackingCode: string, payload: unknown): void {
  if (!io) return;
  const code = trackingCode.toUpperCase();
  io.to(`booking:${code}`).emit('booking:updated', payload);
  io.to('admin:ops').emit('admin:booking_updated', payload);
}

export function emitBookingCreated(payload: unknown): void {
  if (!io) return;
  io.to('admin:ops').emit('admin:booking_created', payload);
}
