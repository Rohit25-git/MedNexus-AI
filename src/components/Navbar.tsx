import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Menu, X, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'dark'); // Set theme in storage
      // Wait, let's keep it 'light' for light
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const handleScrollTo = (id: string) => {
    setIsOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 transition-all duration-300 border-b border-slate-200/50 dark:border-slate-800/40 backdrop-blur-md bg-white/70 dark:bg-darkBg/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary-600 to-accent-400 flex items-center justify-center shadow-lg shadow-primary-500/20">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                MedNexus <span className="text-primary-500 font-extrabold">AI</span>
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center space-x-8">
            <button onClick={() => handleScrollTo('hero')} className="text-sm font-medium text-slate-600 hover:text-primary-500 dark:text-slate-300 dark:hover:text-cyan-400 transition-colors">Home</button>
            <button onClick={() => handleScrollTo('features')} className="text-sm font-medium text-slate-600 hover:text-primary-500 dark:text-slate-300 dark:hover:text-cyan-400 transition-colors">Features</button>
            <button onClick={() => handleScrollTo('technology')} className="text-sm font-medium text-slate-600 hover:text-primary-500 dark:text-slate-300 dark:hover:text-cyan-400 transition-colors">Technology</button>
            <button onClick={() => handleScrollTo('problems')} className="text-sm font-medium text-slate-600 hover:text-primary-500 dark:text-slate-300 dark:hover:text-cyan-400 transition-colors">Solutions</button>
            <button onClick={() => handleScrollTo('pricing')} className="text-sm font-medium text-slate-600 hover:text-primary-500 dark:text-slate-300 dark:hover:text-cyan-400 transition-colors">Pricing</button>
            <button onClick={() => handleScrollTo('faq')} className="text-sm font-medium text-slate-600 hover:text-primary-500 dark:text-slate-300 dark:hover:text-cyan-400 transition-colors">FAQ</button>
          </div>

          {/* Right side options */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Dark Mode */}
            <button 
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all duration-200"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <Sun className="h-4.5 w-4.5 text-yellow-500" /> : <Moon className="h-4.5 w-4.5 text-slate-500" />}
            </button>

            {user ? (
              <>
                <Link 
                  to={`/dashboard/${user.role}`} 
                  className="px-5 py-2.5 text-sm font-medium rounded-xl text-white bg-primary-600 hover:bg-primary-500 shadow-md shadow-primary-500/10 hover:shadow-primary-500/25 transition-all duration-200"
                >
                  Go to Dashboard
                </Link>
                <button 
                  onClick={logout} 
                  className="px-4 py-2.5 text-sm font-medium rounded-xl text-slate-600 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="px-4 py-2.5 text-sm font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="px-5 py-2.5 text-sm font-medium rounded-xl text-white bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 shadow-lg shadow-primary-500/10 hover:shadow-primary-500/20 transition-all duration-200"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <div className="flex lg:hidden items-center space-x-3">
            <button 
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all duration-200"
            >
              {isDarkMode ? <Sun className="h-4.5 w-4.5 text-yellow-500" /> : <Moon className="h-4.5 w-4.5 text-slate-500" />}
            </button>
            
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all duration-200"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white dark:bg-darkBg border-b border-slate-200 dark:border-slate-800/80 shadow-xl px-4 pt-2 pb-6 space-y-3">
          <button onClick={() => handleScrollTo('hero')} className="block w-full text-left py-2 px-3 text-base font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50">Home</button>
          <button onClick={() => handleScrollTo('features')} className="block w-full text-left py-2 px-3 text-base font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50">Features</button>
          <button onClick={() => handleScrollTo('technology')} className="block w-full text-left py-2 px-3 text-base font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50">Technology</button>
          <button onClick={() => handleScrollTo('problems')} className="block w-full text-left py-2 px-3 text-base font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50">Solutions</button>
          <button onClick={() => handleScrollTo('pricing')} className="block w-full text-left py-2 px-3 text-base font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50">Pricing</button>
          <button onClick={() => handleScrollTo('faq')} className="block w-full text-left py-2 px-3 text-base font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50">FAQ</button>

          <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 flex flex-col gap-2">
            {user ? (
              <>
                <Link 
                  to={`/dashboard/${user.role}`} 
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center py-3 text-sm font-medium rounded-xl text-white bg-primary-600 hover:bg-primary-500 shadow-md transition-all"
                >
                  Dashboard
                </Link>
                <button 
                  onClick={() => { setIsOpen(false); logout(); }}
                  className="w-full text-center py-3 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center py-3 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center py-3 text-sm font-medium rounded-xl text-white bg-gradient-to-r from-primary-600 to-accent-600 shadow-lg"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
