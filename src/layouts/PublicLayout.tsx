import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Shield, Heart } from 'lucide-react';

export const PublicLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-darkBg text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Global Navigation */}
      <Navbar />

      {/* Main Page Content */}
      <div className="flex-grow pt-16 sm:pt-20">
        <Outlet />
      </div>

      {/* Landing Page Footer */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200/60 dark:border-slate-900/60 pt-16 pb-8 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-150 dark:border-slate-900">
            
            {/* Logo/Tagline column */}
            <div className="lg:col-span-2 space-y-5">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary-600 to-accent-400 flex items-center justify-center shadow-lg">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  MedNexus <span className="text-primary-500">AI</span>
                </span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
                Empowering patients to own, manage, and share their medical identity. Built with modern, patient-first consent logs and instant emergency health profiles.
              </p>
              <div className="flex items-center space-x-3.5 pt-2">
                <a href="#" className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 text-slate-400 hover:text-primary-500 transition-colors" aria-label="Twitter">
                  <svg className="h-4.5 w-4.5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
                <a href="#" className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 text-slate-400 hover:text-primary-500 transition-colors" aria-label="Linkedin">
                  <svg className="h-4.5 w-4.5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                </a>
                <a href="#" className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 text-slate-400 hover:text-primary-500 transition-colors" aria-label="Github">
                  <svg className="h-4.5 w-4.5 fill-current" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                </a>
              </div>
            </div>

            {/* Links columns */}
            <div>
              <h5 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">Platform</h5>
              <ul className="space-y-3">
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">Features</a></li>
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">Emergency ICE</a></li>
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">Consent Logs</a></li>
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">AI Diagnostics</a></li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">Compliance</h5>
              <ul className="space-y-3">
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">HIPAA Secure</a></li>
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">GDPR Privacy</a></li>
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">ABDM Standard</a></li>
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">Security Ledger</a></li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">Company</h5>
              <ul className="space-y-3">
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">About Us</a></li>
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">Contact</a></li>
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">Documentation</a></li>
                <li><a href="#" className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-cyan-400 transition-colors">Careers</a></li>
              </ul>
            </div>

          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-450 dark:text-slate-500 gap-4">
            <p>&copy; {new Date().getFullYear()} MedNexus AI Inc. All rights reserved.</p>
            <p className="flex items-center gap-1">
              Made with <Heart className="h-3 w-3 text-red-500 fill-red-500" /> for the future of digital health.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
