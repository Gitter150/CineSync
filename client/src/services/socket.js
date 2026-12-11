import { io } from 'socket.io-client';

// Connects to the same origin (proxied by Vite to http://localhost:5000 in dev)
export const socket = io({
  autoConnect: true,
});
