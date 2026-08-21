import React, { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Shield, ArrowLeft, HeartPulse, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthLayout: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    // If user is already authenticated, redirect to their role dashboard
    if (user) {
      navigate(`/dashboard/${user.role}`);
    }
  }, [user, navigate]);

  const showcaseSlides = [
    {
      title: "Complete Data Control",
      desc: "Hospitals no longer own your records. You decide who has access, what they can see, and for how long.",
      icon: Shield
    },
    {
      title: "AI Clinical Insights",
      desc: "Upload records and our LLMs organize them into a simple, beautiful health timeline with risk analysis.",
      icon: Sparkles
    },
    {
      title: "ER Ready QR Code",
      desc: "Generate a dynamic emergency key. If emergency responders scan it, they get quick access to vitals and allergies.",
      icon: HeartPulse
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % showcaseSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-darkBg transition-colors duration-200">
      
      {/* Visual Showcase Panel (Desktop Left Column) */}
      <div className="hidden lg:col-span-5 lg:flex flex-col justify-between p-12 bg-gradient-to-tr from-primary-950 via-primary-900 to-accent-950 text-white relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full bg-primary-500/10 blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 rounded-full bg-cyan-400/10 blur-3xl"></div>

        {/* Top brand */}
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Shield className="h-5 w-5 text-cyan-400" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              MedNexus <span className="text-cyan-400">AI</span>
            </span>
          </Link>
        </div>

        {/* Central Carousel Slides */}
        <div className="relative z-10 my-auto max-w-md">
          <div className="h-72 flex flex-col justify-center">
            {showcaseSlides.map((slide, idx) => {
              const Icon = slide.icon;
              return (
                <div 
                  key={idx} 
                  className={`transition-all duration-500 absolute w-full ${
                    idx === activeStep 
                      ? 'opacity-100 translate-y-0 scale-100' 
                      : 'opacity-0 translate-y-4 scale-95 pointer-events-none'
                  }`}
                >
                  <div className="h-12 w-12 rounded-2xl bg-cyan-450/10 border border-cyan-400/25 flex items-center justify-center text-cyan-400 mb-6 glow-cyan">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-white mb-3 font-sans">{slide.title}</h2>
                  <p className="text-sm text-slate-350 leading-relaxed font-sans">{slide.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Dots Indicator */}
          <div className="flex items-center gap-2 mt-4">
            {showcaseSlides.map((_, idx) => (
              <button 
                key={idx} 
                onClick={() => setActiveStep(idx)}
                className={`h-1.5 rounded-full transition-all duration-350 ${idx === activeStep ? 'w-6 bg-cyan-400' : 'w-1.5 bg-white/20'}`}
              />
            ))}
          </div>
        </div>

        {/* Footer Brand tagline */}
        <div className="relative z-10 text-xs text-slate-400 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-cyan-400" />
          <span>HIPAA & GDPR Compliant Medical Storage Ecosystem</span>
        </div>
      </div>

      {/* Auth Forms Panel (Right Column) */}
      <div className="col-span-1 lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-12 md:p-16 relative">
        {/* Floating return button */}
        <div className="absolute top-6 left-6 z-10">
          <Link 
            to="/" 
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850/80 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Dynamic Outlet Form */}
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
      
    </div>
  );
};
