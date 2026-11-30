import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Separator } from './ui/separator';
import { buttonVariants } from './ui/button';
import { Command, LogOut, MessageSquare, Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.nav
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 h-14 apple-glass border-b border-border/80"
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-foreground text-background shadow-sm transition-transform duration-150 group-hover:scale-105">
            <Command className="h-3.5 w-3.5" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            HackApp
          </span>
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Apple-style Light / Dark Theme Segmented Control */}
          <div
            role="group"
            aria-label="Appearance theme"
            className="inline-flex items-center rounded-full border border-border/80 bg-secondary/90 p-0.5"
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-label="Light mode"
              aria-pressed={theme === 'light'}
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-all duration-150',
                theme === 'light'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Sun className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Light</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-label="Dark mode"
              aria-pressed={theme === 'dark'}
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-all duration-150',
                theme === 'dark'
                  ? 'bg-card text-foreground shadow-sm ring-1 ring-white/10'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Moon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dark</span>
            </button>
          </div>

          {user ? (
            <div className="flex items-center gap-2 sm:gap-2.5">
              <Link
                to="/chat"
                className={cn(
                  buttonVariants({ variant: 'ghost', size: 'sm' }),
                  'rounded-full px-3 text-[13px]'
                )}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Messages</span>
              </Link>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center gap-2 pl-0.5">
                <Avatar size="sm" className="h-7 w-7">
                  <AvatarFallback className="bg-primary text-[11px] font-semibold text-primary-foreground">
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-[13px] font-medium text-foreground sm:block">
                  {user.name}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className={cn(
                  buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
                  'rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
                )}
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/login"
                className={cn(
                  buttonVariants({ variant: 'ghost', size: 'sm' }),
                  'rounded-full px-3.5 text-[13px]'
                )}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={cn(
                  buttonVariants({ size: 'sm' }),
                  'rounded-full px-4 text-[13px]'
                )}
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
