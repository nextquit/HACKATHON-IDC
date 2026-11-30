import { useState, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Message, User } from '../types';
import api from '../services/api';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { ArrowUp, Circle, Hash, MessageCircle, Users } from 'lucide-react';
import { cn } from '../lib/utils';

const ROOMS = ['general', 'tech', 'random'];

const ChatPage = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [directory, setDirectory] = useState<Record<string, User>>({});
  const [input, setInput] = useState('');
  const [currentRoom, setCurrentRoom] = useState('general');
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUser, setTypingUser] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchDirectory = async () => {
      try {
        const { data } = await api.get<User[]>('/api/users');
        if (cancelled) return;
        const nextMap: Record<string, User> = {};
        for (const member of data) {
          nextMap[member._id] = member;
        }
        if (user) {
          nextMap[user._id] = user;
        }
        setDirectory(nextMap);
      } catch {
        if (!cancelled && user) {
          setDirectory({ [user._id]: user });
        }
      }
    };
    fetchDirectory();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    const fetchMessages = async () => {
      try {
        const { data } = await api.get(`/api/messages/${currentRoom}`);
        if (!cancelled) {
          setMessages(data);
        }
      } catch {
        if (!cancelled) {
          setMessages([]);
        }
      }
    };

    fetchMessages();
    setTypingUser('');
    socket?.emit('room:join', currentRoom);

    return () => {
      cancelled = true;
      if (typingTimeout.current) {
        clearTimeout(typingTimeout.current);
        typingTimeout.current = null;
      }
      socket?.emit('typing:stop', { room: currentRoom });
      socket?.emit('room:leave', currentRoom);
    };
  }, [currentRoom, socket]);

  useEffect(() => {
    if (!socket) return;

    const handleReceive = (message: Message) => {
      if (message.room && message.room !== currentRoom) return;
      setMessages((prev) =>
        prev.some((m) => m._id === message._id) ? prev : [...prev, message]
      );
    };

    const handleOnline = (userIds: string[]) => {
      setOnlineUsers(userIds);
    };

    const handleTypingStart = ({ userName }: { userName: string }) => {
      setTypingUser(userName);
    };

    const handleTypingStop = () => {
      setTypingUser('');
    };

    socket.on('message:receive', handleReceive);
    socket.on('users:online', handleOnline);
    socket.on('typing:start', handleTypingStart);
    socket.on('typing:stop', handleTypingStop);

    return () => {
      socket.off('message:receive', handleReceive);
      socket.off('users:online', handleOnline);
      socket.off('typing:start', handleTypingStart);
      socket.off('typing:stop', handleTypingStop);
    };
  }, [socket, currentRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;
    setSending(true);
    try {
      const { data } = await api.post('/api/messages', {
        content: input.trim(),
        room: currentRoom,
      });
      if (socket?.connected) {
        socket.emit('message:send', { room: currentRoom, message: data });
      } else {
        setMessages((prev) =>
          prev.some((m) => m._id === data._id) ? prev : [...prev, data]
        );
      }
      if (typingTimeout.current) {
        clearTimeout(typingTimeout.current);
        typingTimeout.current = null;
      }
      socket?.emit('typing:stop', { room: currentRoom });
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

  const formatTime = (dateStr: string) =>
    new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const resolveOnlineLabel = (id: string) => {
    if (user && id === user._id) return `${user.name} (You)`;
    return directory[id]?.name || `${id.slice(0, 8)}…`;
  };

  return (
    <div className="flex h-[calc(100vh-56px)] overflow-hidden bg-background">
      {/* macOS Messages / Finder Sidebar */}
      <motion.aside
        initial={{ x: -16, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="hidden w-64 shrink-0 flex-col border-r border-border/80 bg-surface md:flex"
      >
        <div className="p-4">
          <p className="mb-2.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Channels
          </p>
          <div className="space-y-1">
            {ROOMS.map((room) => {
              const active = currentRoom === room;
              return (
                <button
                  key={room}
                  type="button"
                  onClick={() => setCurrentRoom(room)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-all duration-150',
                    active
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-background/80 hover:text-foreground dark:hover:bg-card/80'
                  )}
                >
                  <Hash className={cn('h-3.5 w-3.5', active ? 'text-primary-foreground/90' : 'text-muted-foreground')} />
                  <span className="capitalize">{room}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Separator className="bg-border/70" />

        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-3 flex items-center gap-2 px-2.5">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Online
            </p>
            <Badge
              variant="secondary"
              className="ml-auto h-5 border border-border/70 bg-background px-1.5 text-[11px] font-medium text-foreground dark:bg-card"
            >
              {onlineUsers.length}
            </Badge>
          </div>
          <div className="space-y-1">
            {onlineUsers.length === 0 ? (
              <p className="px-2.5 text-xs text-muted-foreground">No active users</p>
            ) : (
              onlineUsers.map((id) => (
                <div
                  key={id}
                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[13px] text-foreground"
                >
                  <Circle className="h-2 w-2 shrink-0 fill-[#34C759] text-[#34C759] dark:fill-[#30D158] dark:text-[#30D158]" />
                  <span className="truncate">{resolveOnlineLabel(id)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Chat Pane */}
      <main className="flex min-w-0 flex-1 flex-col bg-background">
        {/* Frosted Header */}
        <header className="apple-glass shrink-0 border-b border-border/80 px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Hash className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold capitalize tracking-tight text-foreground">
                  {currentRoom}
                </h2>
                <p className="text-[11px] text-muted-foreground">
                  {onlineUsers.length} online
                </p>
              </div>
            </div>

            <Badge
              variant="secondary"
              className="border border-border/70 bg-surface text-[11px] font-medium text-muted-foreground dark:bg-card"
            >
              {messages.length} {messages.length === 1 ? 'message' : 'messages'}
            </Badge>
          </div>

          {/* Mobile Room Switcher Pills */}
          <div className="mt-2.5 flex gap-1.5 md:hidden">
            {ROOMS.map((room) => (
              <button
                key={room}
                type="button"
                onClick={() => setCurrentRoom(room)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors',
                  currentRoom === room
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground'
                )}
              >
                #{room}
              </button>
            ))}
          </div>
        </header>

        {/* Messages Feed */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5 sm:px-6">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-surface text-muted-foreground ring-1 ring-border/80 dark:bg-card">
                <MessageCircle className="h-6 w-6" />
              </div>
              <p className="text-[15px] font-semibold tracking-tight text-foreground">
                Welcome to #{currentRoom}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Send a message to start the conversation.
              </p>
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
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className={cn('flex items-end gap-2.5', isOwn && 'flex-row-reverse')}
                >
                  {!isOwn && (
                    <Avatar size="sm" className="mb-0.5 h-7 w-7 shrink-0">
                      <AvatarFallback className="bg-secondary text-[11px] font-semibold text-foreground">
                        {msg.sender.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}

                  <div
                    className={cn(
                      'flex max-w-[78%] flex-col sm:max-w-md',
                      isOwn ? 'items-end' : 'items-start'
                    )}
                  >
                    <div
                      className={cn(
                        'mb-1 flex items-center gap-1.5 px-1',
                        isOwn && 'flex-row-reverse'
                      )}
                    >
                      {!isOwn && (
                        <span className="text-[11px] font-medium text-muted-foreground">
                          {msg.sender.name}
                        </span>
                      )}
                      <span className="text-[11px] text-muted-foreground/80">
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>

                    <div
                      className={cn(
                        'px-4 py-2.5 text-[14px] leading-relaxed',
                        isOwn
                          ? 'rounded-[20px] rounded-br-[6px] bg-[#007AFF] text-white shadow-sm dark:bg-[#0A84FF]'
                          : 'rounded-[20px] rounded-bl-[6px] bg-bubble-in text-bubble-in-foreground'
                      )}
                    >
                      {msg.content}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* iMessage Typing Bubble */}
          <AnimatePresence>
            {typingUser && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="flex items-center gap-2.5"
              >
                <div className="flex gap-1 rounded-[20px] rounded-bl-[6px] bg-bubble-in px-3.5 py-2.5">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
                      animate={{ opacity: [0.35, 1, 0.35], y: [0, -2, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.16 }}
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">
                  {typingUser} is typing…
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} />
        </div>

        {/* iMessage Pill Composer */}
        <div className="apple-glass shrink-0 border-t border-border/80 px-4 py-3 sm:px-6">
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 rounded-full border border-input/80 bg-background/95 py-1.5 pl-4 pr-1.5 shadow-sm transition-all focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/20 dark:bg-card/90"
          >
            <input
              type="text"
              placeholder={`Message #${currentRoom}`}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                handleTyping();
              }}
              className="h-8 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              autoComplete="off"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={sending || !input.trim()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all hover:bg-primary/90 active:scale-95 disabled:pointer-events-none disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4 stroke-[2.5]" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default ChatPage;
