import { io, Socket } from 'socket.io-client';
import { User, Message } from '../store/useStore';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<(data: unknown) => void>> = new Map();

  connect(serverUrl: string, roomId: string, userName: string): Promise<User> {
    return new Promise((resolve, reject) => {
      this.socket = io(serverUrl, {
        transports: ['websocket', 'polling'],
        query: {
          roomId,
          userName,
        },
      });

      this.socket.on('connect', () => {
        console.log('Forbundet til server:', this.socket?.id);
      });

      this.socket.on('connect_error', (error) => {
        console.error('Forbindelsesfejl:', error);
        reject(error);
      });

      this.socket.on('user-joined', (user: User) => {
        this.emit('user-joined', user);
      });

      this.socket.on('user-left', (userId: string) => {
        this.emit('user-left', userId);
      });

      this.socket.on('users-update', (users: User[]) => {
        this.emit('users-update', users);
      });

      this.socket.on('user-moved', (data: { userId: string; position: [number, number, number]; rotation: [number, number, number] }) => {
        this.emit('user-moved', data);
      });

      this.socket.on('user-speaking', (data: { userId: string; isSpeaking: boolean }) => {
        this.emit('user-speaking', data);
      });

      this.socket.on('chat-message', (message: Message) => {
        this.emit('chat-message', message);
      });

      this.socket.on('room-created', (data: { roomId: string; user: User }) => {
        this.emit('room-created', data);
        resolve(data.user);
      });

      this.socket.on('room-joined', (data: { users: User[]; user: User }) => {
        this.emit('room-joined', data);
        resolve(data.user);
      });

      this.socket.on('error', (error: { message: string }) => {
        this.emit('error', error);
        reject(new Error(error.message));
      });
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  sendPosition(position: [number, number, number], rotation: [number, number, number]): void {
    if (this.socket?.connected) {
      this.socket.emit('move', { position, rotation });
    }
  }

  sendSpeaking(isSpeaking: boolean): void {
    if (this.socket?.connected) {
      this.socket.emit('speaking', { isSpeaking });
    }
  }

  sendMessage(text: string): void {
    if (this.socket?.connected) {
      this.socket.emit('chat-message', { text });
    }
  }

  on(event: string, callback: (data: unknown) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  private emit(event: string, data: unknown): void {
    this.listeners.get(event)?.forEach((callback) => callback(data));
  }

  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}

export const socketService = new SocketService();
