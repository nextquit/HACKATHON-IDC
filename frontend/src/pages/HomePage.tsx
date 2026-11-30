import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { buttonVariants } from '../components/ui/button';
import { cn } from '../lib/utils';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import { ArrowRight, MessageSquare, Shield, Database, Sparkles, Wifi } from 'lucide-react';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const features = [
  {
    icon: Shield,
    title: 'Auth Ready',
    desc: 'JWT-based sign in and registration backed by bcrypt password hashing.',
    color: 'text-[#007AFF] dark:text-[#0A84FF]',
    bg: 'bg-[#007AFF]/10 dark:bg-[#0A84FF]/15',
  },
  {
    icon: Wifi,
    title: 'Real-Time Messages',
    desc: 'Socket.io powered live rooms, presence tracking, and typing indicators.',
    color: 'text-[#34C759] dark:text-[#30D158]',
    bg: 'bg-[#34C759]/12 dark:bg-[#30D158]/15',
  },
  {
    icon: Database,
    title: 'MongoDB Schemas',
    desc: 'Structured User and Message models with Mongoose and typed API responses.',
    color: 'text-[#FF9500] dark:text-[#FF9F0A]',
    bg: 'bg-[#FF9500]/12 dark:bg-[#FF9F0A]/15',
  },
];

const stack = [
  'React + TypeScript',
  'Tailwind CSS',
  'Base UI',
  'Framer Motion',
  'Node.js + Express',
  'MongoDB',
  'Socket.io',
];

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="relative min-h-[calc(100vh-56px)] overflow-hidden bg-background">
      {/* Subtle Apple-style ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 h-[440px] bg-[radial-gradient(ellipse_at_top,rgba(0,113,227,0.08),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(10,132,255,0.16),transparent_65%)]"
      />

      <div className="relative mx-auto flex max-w-5xl flex-col items-center px-4 py-16 sm:px-6 sm:py-24">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="w-full max-w-3xl space-y-6 text-center"
        >
          {/* Eyebrow Pill */}
          <motion.div variants={item}>
            <Badge
              variant="secondary"
              className="border border-border/80 bg-surface px-3.5 py-1 text-xs font-medium text-muted-foreground"
            >
              <Sparkles className="h-3 w-3 text-primary" />
              Hackathon Starter Kit
            </Badge>
          </motion.div>

          {/* Hero Display Headline */}
          <motion.h1
            variants={item}
            className="text-5xl font-semibold tracking-[-0.035em] leading-[1.06] text-foreground sm:text-[64px]"
          >
            Build Fast.
            <br />
            <span className="text-primary">Ship Faster.</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={item}
            className="mx-auto max-w-xl text-lg font-normal leading-relaxed text-muted-foreground sm:text-[20px]"
          >
            A refined full-stack workspace with authentication, real-time messaging, and adaptive light and dark surfaces.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={item}
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
          >
            {user ? (
              <>
                <Link
                  to="/chat"
                  className={cn(
                    buttonVariants({ size: 'lg' }),
                    'rounded-full px-7 font-medium shadow-sm'
                  )}
                >
                  <MessageSquare className="h-4 w-4" />
                  Open Messages
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="px-2 text-sm text-muted-foreground">
                  Signed in as{' '}
                  <span className="font-medium text-foreground">{user.name}</span>
                </span>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className={cn(
                    buttonVariants({ size: 'lg' }),
                    'rounded-full px-7 font-medium shadow-sm'
                  )}
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className={cn(
                    buttonVariants({ size: 'lg', variant: 'outline' }),
                    'rounded-full px-7 font-medium'
                  )}
                >
                  Sign In
                </Link>
              </>
            )}
          </motion.div>

          {/* Stack Pills */}
          <motion.div
            variants={item}
            className="flex flex-wrap justify-center gap-2 pt-3"
          >
            {stack.map((label) => (
              <Badge
                key={label}
                variant="secondary"
                className="border border-border/60 bg-surface/90 px-3 py-1 text-[11px] font-medium text-muted-foreground dark:bg-card"
              >
                {label}
              </Badge>
            ))}
          </motion.div>
        </motion.div>

        {/* Apple-style Bento Feature Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="mt-16 grid w-full grid-cols-1 gap-5 md:grid-cols-3"
        >
          {features.map((f) => (
            <motion.div key={f.title} variants={item}>
              <Card className="h-full border-border/80 bg-surface/80 py-0 shadow-apple-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-apple-md dark:bg-card dark:shadow-none dark:hover:border-white/15">
                <CardContent className="p-7">
                  <div
                    className={cn(
                      'mb-5 flex h-11 w-11 items-center justify-center rounded-2xl',
                      f.bg
                    )}
                  >
                    <f.icon className={cn('h-5 w-5', f.color)} />
                  </div>
                  <h3 className="mb-1.5 text-[17px] font-semibold tracking-tight text-foreground">
                    {f.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {f.desc}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default HomePage;
