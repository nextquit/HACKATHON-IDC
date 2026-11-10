export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  isOnline: boolean;
  createdAt: string;
  token?: string;
}

export interface Message {
  _id: string;
  sender: User;
  content: string;
  room: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface SocketMessage {
  room: string;
  message: Message;
}
