import { useState, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Message } from '../types';
import api from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Send, Hash, Users, Circle } from 'lucide-react';
import { cn } from '../lib/utils';

const ROOMS = ['general', 'tech', 'random'];

const ChatPage = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [currentRoom, setCurrentRoom] = useState('general');
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUser, setTypingUser] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const { data } = await api.get(`/api/messages/${currentRoom}`);
        setMessages(data);
      } catch {
        setMessages([]);
      }
    };
    fetchMessages();
    socket?.emit('room:join', currentRoom);
    return () => { socket?.emit('room:leave', currentRoom); };
  }, [currentRoom, socket]);

  useEffect(() => {
    if (!socket) return;
    socket.on('message:receive', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });
    socket.on('users:online', (userIds: string[]) => {
      setOnlineUsers(userIds);
    });
    socket.on('typing:start', ({ userName }: { userName: string }) => {
      setTypingUser(userName);
    });
    socket.on('typing:stop', () => setTypingUser(''));
    return () => {
      socket.off('message:receive');
      socket.off('users:online');
      socket.off('typing:start');
      socket.off('typing:stop');
    };
  }, [socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;
    setSending(true);
    try {
      const { data } = await api.post('/api/messages', {
        content: input.trim(),
        room: currentRoom,
      });
      socket?.emit('message:send', { room: currentRoom, message: data });
      setInput('');
    } catch (err) {
      console.error('Failed to send message', err);
    } finally {
      setSending(false);
    }
  };

  const handleTyping = () => {
    socket?.emit('typing:start', { room: currentRoom, userName: user?.name });
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket?.emit('typing:stop', { room: currentRoom });
    }, 1500);
  };

  const switchRoom = (room: string) => {
    socket?.emit('room:leave', currentRoom);
    setCurrentRoom(room);
  };

  const formatTime = (dateStr: string) =>
    new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex h-[calc(100vh-57px)] bg-background">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="w-60 border-r border-border flex flex-col shrink-0"
      >
        {/* Rooms */}
        <div className="p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2">
            Channels
          </p>
          <div className="space-y-0.5">
            {ROOMS.map((room) => (
              <button
                key={room}
                onClick={() => switchRoom(room)}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-left',
                  currentRoom === room
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                <Hash className="w-3.5 h-3.5" />
                {room}
              </button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Online users */}
        <div className="p-4">
          <div className="flex items-center gap-2 mb-2 px-2">
            <Users className="w-3.5 h-3.5 text-muted-foreground" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Online
            </p>
            <Badge variant="secondary" className="ml-auto text-xs px-1.5 py-0">
              {onlineUsers.length}
            </Badge>
          </div>
          <div className="space-y-1">
            {onlineUsers.length === 0 ? (
              <p className="text-xs text-muted-foreground px-2">No users online</p>
            ) : (
              onlineUsers.map((id) => (
                <div key={id} className="flex items-center gap-2 px-2 py-1">
                  <Circle className="w-2 h-2 fill-green-500 text-green-500" />
                  <span className="text-xs text-muted-foreground truncate">{id.slice(0, 10)}…</span>
                </div>
              ))
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main chat */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Chat header */}
        <div className="px-6 py-3 border-b border-border flex items-center gap-2 shrink-0">
          <Hash className="w-4 h-4 text-muted-foreground" />
          <h2 className="font-semibold">{currentRoom}</h2>
          <Badge variant="secondary" className="ml-auto text-xs">
            {messages.length} messages
          </Badge>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mb-4">
                <Hash className="w-7 h-7 text-muted-foreground" />
              </div>
              <p className="font-medium text-foreground">Welcome to #{currentRoom}</p>
              <p className="text-sm text-muted-foreground mt-1">Be the first to send a message!</p>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isOwn = msg.sender._id === user?._id;
              return (
                <motion.div
                  key={msg._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={cn('flex gap-3', isOwn && 'flex-row-reverse')}
                >
                  <Avatar className="w-8 h-8 shrink-0">
                    <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
                      {msg.sender.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className={cn('flex flex-col max-w-sm', isOwn && 'items-end')}>
                    <div className={cn('flex items-center gap-2 mb-1', isOwn && 'flex-row-reverse')}>
                      <span className="text-xs font-medium">{msg.sender.name}</span>
                      <span className="text-xs text-muted-foreground">{formatTime(msg.createdAt)}</span>
                    </div>
                    <div
                      className={cn(
                        'px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
                        isOwn
                          ? 'bg-primary text-primary-foreground rounded-tr-sm'
                          : 'bg-secondary text-secondary-foreground rounded-tl-sm'
                      )}
                    >
                      {msg.content}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Typing indicator */}
          <AnimatePresence>
            {typingUser && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="flex items-center gap-2"
              >
                <div className="flex gap-1 bg-secondary px-3 py-2 rounded-2xl rounded-tl-sm">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="w-1.5 h-1.5 bg-muted-foreground rounded-full"
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">{typingUser} is typing…</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} />
        </div>

        {/* Input bar */}
        <div className="px-6 py-4 border-t border-border shrink-0">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input
              placeholder={`Message #${currentRoom}`}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                handleTyping();
              }}
              className="flex-1"
              autoComplete="off"
            />
            <Button type="submit" disabled={sending || !input.trim()} size="icon">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default ChatPage;
