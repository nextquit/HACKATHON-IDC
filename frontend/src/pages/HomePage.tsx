import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { buttonVariants } from '../components/ui/button';
import { cn } from '../lib/utils';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import { ArrowRight, MessageSquare, Shield, Database, Zap, Wifi } from 'lucide-react';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const features = [
  {
    icon: Shield,
    title: 'Auth Ready',
    desc: 'JWT-based login & registration with bcrypt password hashing.',
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
  },
  {
    icon: Wifi,
    title: 'Real-time Chat',
    desc: 'Socket.io powered live messaging with rooms & typing indicators.',
    color: 'text-green-400',
    bg: 'bg-green-400/10',
  },
  {
    icon: Database,
    title: 'MongoDB Models',
    desc: 'User & Message schemas with Mongoose, fully typed.',
    color: 'text-orange-400',
    bg: 'bg-orange-400/10',
  },
];

const stack = [
  { label: 'React + TypeScript', variant: 'secondary' as const },
  { label: 'Tailwind CSS', variant: 'secondary' as const },
  { label: 'shadcn/ui', variant: 'secondary' as const },
  { label: 'Framer Motion', variant: 'secondary' as const },
  { label: 'Node.js + Express', variant: 'secondary' as const },
  { label: 'MongoDB', variant: 'secondary' as const },
  { label: 'Socket.io', variant: 'secondary' as const },
];

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-57px)] flex flex-col items-center justify-center px-4 py-16">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="w-full max-w-3xl text-center space-y-6"
      >
        {/* Badge */}
        <motion.div variants={item}>
          <Badge variant="secondary" className="px-3 py-1 text-xs font-medium gap-1.5">
            <Zap className="w-3 h-3" />
            Hackathon Starter Kit
          </Badge>
        </motion.div>

        {/* Heading */}
        <motion.h1
          variants={item}
          className="text-5xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-br from-foreground via-foreground/80 to-foreground/40 bg-clip-text text-transparent"
        >
          Build Fast.
          <br />
          <span className="text-primary">Ship Faster.</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p variants={item} className="text-muted-foreground text-lg max-w-xl mx-auto">
          A production-ready full-stack setup with auth, real-time chat, and a beautiful UI — so you can focus on your idea.
        </motion.p>

        {/* Stack badges */}
        <motion.div variants={item} className="flex flex-wrap gap-2 justify-center">
          {stack.map((s) => (
            <Badge key={s.label} variant={s.variant} className="text-xs">
              {s.label}
            </Badge>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div variants={item} className="flex gap-3 justify-center">
          {user ? (
            <>
              <p className="flex items-center text-muted-foreground text-sm">
                Welcome back,{' '}
                <span className="text-foreground font-semibold ml-1">{user.name}</span>
                &nbsp;👋
              </p>
              <Link to="/chat" className={cn(buttonVariants(), 'flex items-center gap-2')}>
                <MessageSquare className="w-4 h-4" />
                Open Chat
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          ) : (
            <>
              <Link to="/register" className={cn(buttonVariants({ size: 'lg' }), 'flex items-center gap-1')}>
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
                Sign In
              </Link>
            </>
          )}
        </motion.div>
      </motion.div>

      {/* Feature cards */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl mt-20"
      >
        {features.map((f) => (
          <motion.div key={f.title} variants={item}>
            <Card className="border-border bg-card/50 hover:bg-card hover:border-border/80 transition-all duration-200 group">
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-xl ${f.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                  <f.icon className={`w-5 h-5 ${f.color}`} />
                </div>
                <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default HomePage;
