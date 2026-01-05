import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, LogOut, Menu, X, Shield } from 'lucide-react';
import { useDPL } from '@/context/DPLContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import northwesternLogo from '@/assets/northwestern.png';
import zbtLogo from '@/assets/zbt.png';

const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/this-week', label: 'This Week' },
  { path: '/rankings', label: 'Power Rankings' },
  { path: '/book', label: 'The Book' },
];

export default function Navigation() {
  const location = useLocation();
  const { isCommissioner, login, logout } = useDPL();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (login(password)) {
      setIsLoginOpen(false);
      setPassword('');
      setError('');
    } else {
      setError('Invalid password');
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 glass-strong"
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logos */}
            <Link to="/" className="flex items-center gap-3 group">
              <motion.img 
                src={northwesternLogo} 
                alt="Northwestern" 
                className="h-8 md:h-10 w-auto"
                whileHover={{ scale: 1.05 }}
              />
              <motion.img 
                src={zbtLogo} 
                alt="ZBT" 
                className="h-8 md:h-10 w-auto"
                whileHover={{ scale: 1.05 }}
              />
              <span className="hidden sm:block text-lg font-bold text-gradient ml-2">DPL</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="relative px-4 py-2 text-sm font-medium transition-colors"
                >
                  <span className={location.pathname === link.path ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}>
                    {link.label}
                  </span>
                  {location.pathname === link.path && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full"
                    />
                  )}
                </Link>
              ))}
            </div>

            {/* Commissioner Button */}
            <div className="flex items-center gap-2">
              {isCommissioner && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 border border-primary/50 text-xs font-medium text-primary-foreground"
                >
                  <Shield className="w-3 h-3" />
                  Commissioner
                </motion.div>
              )}
              
              <Button
                variant={isCommissioner ? "destructive" : "outline"}
                size="sm"
                onClick={isCommissioner ? handleLogout : () => setIsLoginOpen(true)}
                className="hidden sm:flex items-center gap-2"
              >
                {isCommissioner ? (
                  <>
                    <LogOut className="w-4 h-4" />
                    Logout
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Commissioner
                  </>
                )}
              </Button>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-border/50 bg-background/95 backdrop-blur-xl"
            >
              <div className="container mx-auto px-4 py-4 space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={`block px-4 py-3 rounded-lg font-medium transition-colors ${
                      location.pathname === link.path
                        ? 'bg-primary/20 text-foreground'
                        : 'text-muted-foreground hover:bg-card hover:text-foreground'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="pt-2 border-t border-border/50">
                  <Button
                    variant={isCommissioner ? "destructive" : "outline"}
                    className="w-full justify-center gap-2"
                    onClick={() => {
                      if (isCommissioner) {
                        handleLogout();
                      } else {
                        setIsLoginOpen(true);
                      }
                      setIsMenuOpen(false);
                    }}
                  >
                    {isCommissioner ? (
                      <>
                        <LogOut className="w-4 h-4" />
                        Logout
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        Commissioner Login
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Login Dialog */}
      <Dialog open={isLoginOpen} onOpenChange={setIsLoginOpen}>
        <DialogContent className="glass-strong border-border/50">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              Commissioner Login
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className="bg-input/50"
            />
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-destructive text-sm"
              >
                {error}
              </motion.p>
            )}
            <Button onClick={handleLogin} className="w-full gradient-primary">
              Login
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
