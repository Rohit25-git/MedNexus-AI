import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Shield, 
  ArrowRight, 
  CheckCircle, 
  Activity, 
  FileText, 
  Lock, 
  UserCheck, 
  QrCode, 
  Flame, 
  FileWarning, 
  ChevronDown, 
  UserMinus, 
  TrendingUp, 
  Zap, 
  Fingerprint, 
  Check 
} from 'lucide-react';

export const Landing: React.FC = () => {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const problems = [
    {
      title: "Fragmented Health Records",
      desc: "Your medical files are locked in different hospital portals. You have to login to 10 systems to see your history.",
      icon: FileWarning,
      color: "from-amber-500/10 to-amber-500/5 text-amber-500 border-amber-500/20"
    },
    {
      title: "Consent & Privacy Abuse",
      desc: "Hospitals share patient data with research groups or insurance agencies without patient permission.",
      icon: Lock,
      color: "from-red-500/10 to-red-500/5 text-red-500 border-red-500/20"
    },
    {
      title: "ER Information Void",
      desc: "During critical emergencies, responders have zero access to your blood type, chronic allergies, or medication logs.",
      icon: Flame,
      color: "from-rose-500/10 to-rose-500/5 text-rose-500 border-rose-500/20"
    },
    {
      title: "No Continuous Monitor",
      desc: "Doctor checks occur once a year. Vital trends (heart rate, blood pressure) are never logged for continuous diagnostics.",
      icon: Activity,
      color: "from-orange-500/10 to-orange-500/5 text-orange-500 border-orange-500/20"
    }
  ];

  const features = [
    {
      title: "Patient-Owned Record Vault",
      desc: "Store files (PDFs, JPGs, lab results) securely. All files are encrypted and owned by you, not the clinic.",
      icon: FolderLockIcon
    },
    {
      title: "AI Medical Summarizer",
      desc: "Our PaddleOCR and LLM extraction reads complex medical jargon and summarizes it into a clean, searchable health timeline.",
      icon: Zap
    },
    {
      title: "Dynamic QR Sharing",
      desc: "Generate time-limited QR codes. Let specific doctors scan it to view selected files during check-ups.",
      icon: QrCode
    },
    {
      title: "ICE Emergency Profile",
      desc: "Set up vital medical records (blood type, asthma warnings) that are viewable instantly during medical crises.",
      icon: Fingerprint
    },
    {
      title: "Trusted Doctor Registry",
      desc: "Formally connect with primary doctors. Revoke their access at any time with a single click in your vault dashboard.",
      icon: UserCheck
    },
    {
      title: "Daily Vitals Analytics",
      desc: "Sync smart wearables and input metrics like heart rate or blood sugar. Visualize data inside custom responsive graphs.",
      icon: TrendingUp
    }
  ];

  const faqs = [
    {
      q: "Who owns my medical records on MedNexus AI?",
      a: "You do. Unlike traditional hospital EHR portals where clinics hold your database, MedNexus AI puts all medical records, prescription timelines, and scans under your personal cryptographic control."
    },
    {
      q: "Can doctors access my records during emergencies?",
      a: "Yes. By configuring an Emergency Profile, you choose what vital stats (allergies, medication) are public. First responders scan your emergency card QR code to read this specific dashboard. All bypasses trigger audit logs."
    },
    {
      q: "How does the AI timeline extraction work?",
      a: "When you upload files (e.g. a lab report PDF or a prescription slip), our OCR model extracts the text. LangChain then categorizes the findings, flags risk ratings, and updates your medical timeline."
    },
    {
      q: "Is MedNexus AI HIPAA and GDPR compliant?",
      a: "Yes. We enforce enterprise-grade security structures. Access control utilizes role-based verification, audits track every record entry/view, and no medical files are shared without active patient approval."
    }
  ];

  function FolderLockIcon(props: any) {
    return <FileText {...props} />;
  }

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className="overflow-x-hidden font-sans">
      
      {/* 1. HERO SECTION */}
      <section id="hero" className="relative pt-24 pb-20 sm:pt-32 sm:pb-28 lg:pt-40 lg:pb-36 bg-gradient-to-br from-white via-primary-50/20 to-accent-50/10 dark:from-darkBg dark:via-primary-950/10 dark:to-accent-950/5 transition-all">
        {/* Animated Background Gradients */}
        <div className="absolute inset-0 bg-grid-pattern opacity-5 dark:opacity-10 pointer-events-none"></div>
        <div className="absolute -top-40 right-0 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-primary-400/20 to-accent-400/20 blur-3xl opacity-60 pointer-events-none"></div>
        <div className="absolute top-1/2 left-0 w-[300px] h-[300px] rounded-full bg-primary-400/10 blur-3xl opacity-40 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Text Column */}
            <div className="col-span-1 lg:col-span-7 space-y-6 sm:space-y-8 text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-primary-55/10 dark:bg-primary-950/40 text-primary-650 dark:text-cyan-400 border border-primary-250/20 dark:border-primary-900/30">
                <span className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-pulse"></span>
                Next-Gen Healthcare SaaS Platform
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                One Health Identity.<br />
                <span className="bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
                  Complete Control.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Store your medical records securely. Share them only when you want. Connect with trusted family doctors. Receive AI-powered health insights instantly.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link 
                  to="/register" 
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 shadow-xl shadow-primary-500/20 flex items-center justify-center gap-2 hover:translate-y-[-1px] transition-all"
                >
                  Start Free Trial
                  <ArrowRight className="h-4.5 w-4.5" />
                </Link>
                <a 
                  href="#features" 
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl text-sm font-semibold border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900/50 flex items-center justify-center transition-colors"
                >
                  Explore Features
                </a>
              </div>
            </div>

            {/* Illustration Column */}
            <div className="col-span-1 lg:col-span-5 relative flex justify-center">
              {/* Glassmorphic dashboard mockup */}
              <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 bg-white/70 dark:bg-slate-900/60 backdrop-blur-md shadow-2xl relative animate-float">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-400"></div>
                    <div className="h-3 w-3 rounded-full bg-yellow-450"></div>
                    <div className="h-3 w-3 rounded-full bg-emerald-400"></div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Medical Record Vault</span>
                </div>

                <div className="mt-5 space-y-4">
                  {/* File 1 */}
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-900 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-cyan-400 flex items-center justify-center">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-250">blood_panel_report.pdf</h4>
                        <span className="text-[9px] text-slate-400">Organized via MedNexus AI</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">OCR Read</span>
                  </div>

                  {/* File 2 */}
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-900 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-accent-50 dark:bg-accent-950/20 text-accent-600 dark:text-cyan-400 flex items-center justify-center">
                        <QrCode className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-250">Emergency Access Token</h4>
                        <span className="text-[9px] text-slate-400">QR active for 2 hours</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-cyan-400">Sharing</span>
                  </div>
                </div>

                {/* Floating metrics box */}
                <div className="absolute -bottom-5 -right-5 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-white/90 dark:bg-darkCard/90 shadow-xl flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center text-rose-500">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Heart Rate</span>
                    <span className="text-sm font-bold text-slate-800 dark:text-white">72 bpm</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. TRUST SECTION */}
      <section className="py-10 bg-slate-100/50 dark:bg-slate-900/30 border-y border-slate-200/50 dark:border-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 text-center text-slate-400 dark:text-slate-500 font-semibold text-sm">
            <div className="flex items-center justify-center gap-1.5"><CheckCircle className="h-4 w-4 text-primary-500" /> Patient Controlled</div>
            <div className="flex items-center justify-center gap-1.5"><CheckCircle className="h-4 w-4 text-primary-500" /> AI-Powered Timeline</div>
            <div className="flex items-center justify-center gap-1.5"><CheckCircle className="h-4 w-4 text-primary-500" /> Secure QR Keys</div>
            <div className="flex items-center justify-center gap-1.5"><CheckCircle className="h-4 w-4 text-primary-500" /> Emergency ICE Profile</div>
            <div className="flex items-center justify-center gap-1.5"><CheckCircle className="h-4 w-4 text-primary-500" /> HIPAA / GDPR Base</div>
            <div className="flex items-center justify-center gap-1.5"><CheckCircle className="h-4 w-4 text-primary-500" /> future ABDM Ready</div>
          </div>
        </div>
      </section>

      {/* 3. PROBLEM SECTION */}
      <section id="problems" className="py-20 sm:py-24 bg-white dark:bg-darkBg transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-sans">
              The Crises of Modern Healthcare Data
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              The healthcare ecosystem has progressed, but patient record systems remain broken, fragmented, and unsafe.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {problems.map((prob, idx) => {
              const Icon = prob.icon;
              return (
                <div key={idx} className={`p-6 rounded-3xl border bg-gradient-to-b ${prob.color} space-y-4`}>
                  <div className="h-10 w-10 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center border border-slate-200/20 shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white font-sans">{prob.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-sans">{prob.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. WORKFLOW / SOLUTION SECTION */}
      <section id="technology" className="py-20 sm:py-24 bg-slate-50/50 dark:bg-slate-900/20 border-y border-slate-200/50 dark:border-slate-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-sans">
              How the Ecosystem Works
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              MedNexus AI sits between files, clinical models, and doctors, building a continuous flow under patient ownership.
            </p>
          </div>

          <div className="relative">
            {/* Visual Workflow Timeline */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10 text-center">
              
              <div className="p-6 rounded-2xl bg-white dark:bg-darkCard border border-slate-200/60 dark:border-slate-800 shadow-lg space-y-3">
                <span className="text-xs font-bold text-primary-500 uppercase tracking-widest">Step 01</span>
                <h4 className="text-base font-bold text-slate-850 dark:text-slate-200">Patient Uploads Record</h4>
                <p className="text-xs text-slate-450 dark:text-slate-400">Drag files (reports, prescriptions) directly into your secure vault.</p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-darkCard border border-slate-200/60 dark:border-slate-800 shadow-lg space-y-3">
                <span className="text-xs font-bold text-primary-500 uppercase tracking-widest">Step 02</span>
                <h4 className="text-base font-bold text-slate-850 dark:text-slate-200">AI OCR Summary</h4>
                <p className="text-xs text-slate-450 dark:text-slate-400">PaddleOCR parses details while LangChain outputs clinical insights.</p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-darkCard border border-slate-200/60 dark:border-slate-800 shadow-lg space-y-3">
                <span className="text-xs font-bold text-primary-500 uppercase tracking-widest">Step 03</span>
                <h4 className="text-base font-bold text-slate-850 dark:text-slate-200">Consent Control</h4>
                <p className="text-xs text-slate-450 dark:text-slate-400">Choose who to share with and set automatic expiration timers.</p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-darkCard border border-slate-200/60 dark:border-slate-800 shadow-lg space-y-3">
                <span className="text-xs font-bold text-primary-500 uppercase tracking-widest">Step 04</span>
                <h4 className="text-base font-bold text-slate-850 dark:text-slate-200">Continuous Sync</h4>
                <p className="text-xs text-slate-450 dark:text-slate-400">Sync with smartwatch vitals, updating care logs for doctors.</p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURES SECTION */}
      <section id="features" className="py-20 sm:py-24 bg-white dark:bg-darkBg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <span className="text-xs font-extrabold uppercase tracking-widest text-primary-500">Core Features</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              A Complete Patient-First Healthcare Platform
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Every detail is engineered for visual elegance, accessibility compliance, and seamless patient authorization controls.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="p-7 rounded-3xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-darkCard/50 hover:bg-slate-50/50 dark:hover:bg-darkCard transition-all shadow-md group">
                  <div className="h-10 w-10 rounded-xl bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-cyan-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{feat.title}</h3>
                  <p className="text-sm text-slate-550 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. PRICING SECTION */}
      <section id="pricing" className="py-20 sm:py-24 bg-slate-50/50 dark:bg-slate-900/20 border-y border-slate-200/50 dark:border-slate-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              Transparent, Flexible Plans
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Always free for patients. Doctors and hospitals subscribe for advanced patient lookup and consent automation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Patients plan */}
            <div className="p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-darkCard flex flex-col justify-between shadow-lg">
              <div>
                <h4 className="text-base font-bold text-slate-800 dark:text-white">Patients Plan</h4>
                <p className="text-xs text-slate-400 mt-1">For individuals who want control of their records.</p>
                <div className="my-6">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">$0</span>
                  <span className="text-xs text-slate-450 dark:text-slate-400"> / Lifetime Free</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-850 pt-5">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> Unlimited File Uploads</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> AI OCR Timeline Processing</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> Dynamic QR Sharing Panel</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> Emergency Vital ICE Card</li>
                </ul>
              </div>
              <Link to="/register" className="mt-8 w-full py-3 text-center rounded-xl text-xs font-semibold text-primary-650 bg-primary-50 hover:bg-primary-100 dark:text-cyan-400 dark:bg-slate-800/40 dark:hover:bg-slate-800 transition-colors">Register as Patient</Link>
            </div>

            {/* Doctors plan */}
            <div className="p-8 rounded-3xl border-2 border-primary-500 bg-white dark:bg-darkCard/80 flex flex-col justify-between shadow-2xl relative">
              <div className="absolute top-0 right-8 -translate-y-1/2 px-3 py-1 rounded-full text-[10px] font-bold bg-primary-500 text-white tracking-wide uppercase">Most Popular</div>
              <div>
                <h4 className="text-base font-bold text-slate-850 dark:text-white">Practitioner Plan</h4>
                <p className="text-xs text-slate-400 mt-1">For private clinics and individual specialists.</p>
                <div className="my-6">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">$49</span>
                  <span className="text-xs text-slate-450 dark:text-slate-400"> / month</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-850 pt-5">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> Patient Search Directory</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> Consent Request Dashboard</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> Electronic Prescription Tools</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> Multi-clinic Roster Synced</li>
                </ul>
              </div>
              <Link to="/register" className="mt-8 w-full py-3 text-center rounded-xl text-xs font-semibold text-white bg-primary-600 hover:bg-primary-500 shadow-lg shadow-primary-500/10 transition-colors">Register as Doctor</Link>
            </div>

            {/* Hospitals plan */}
            <div className="p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-darkCard flex flex-col justify-between shadow-lg">
              <div>
                <h4 className="text-base font-bold text-slate-800 dark:text-white">Enterprise Network</h4>
                <p className="text-xs text-slate-400 mt-1">For multi-specialty clinics and networks.</p>
                <div className="my-6">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">$299</span>
                  <span className="text-xs text-slate-450 dark:text-slate-400"> / month</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-850 pt-5">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> Super-admin Compliance Log</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> ER Bypass Automation API</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> Staff Verification Roster</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary-500" /> Custom SLA & Dedicated Servers</li>
                </ul>
              </div>
              <Link to="/register" className="mt-8 w-full py-3 text-center rounded-xl text-xs font-semibold text-primary-650 bg-primary-50 hover:bg-primary-100 dark:text-cyan-400 dark:bg-slate-800/40 dark:hover:bg-slate-800 transition-colors">Register Hospital</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIAL SECTION */}
      <section className="py-20 sm:py-24 bg-white dark:bg-darkBg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              Trusted by Patients & Clinicians
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 space-y-4">
              <p className="text-sm italic text-slate-500 dark:text-slate-400 leading-relaxed">
                "MedNexus AI completely changed how I interact with doctors. When I saw my pulmonologist yesterday, I simply opened the app, granted read-access for 2 hours, and she had my complete diagnostic history immediately."
              </p>
              <div className="flex items-center gap-3">
                <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100" alt="Client" className="h-10 w-10 rounded-full object-cover" />
                <div>
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">Sarah Jenkins</h5>
                  <span className="text-[10px] text-slate-400">Asthma Patient</span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 space-y-4">
              <p className="text-sm italic text-slate-500 dark:text-slate-400 leading-relaxed">
                "Having access to high-fidelity, structured medical reports parsed from multiple laboratories makes cardiologist visits three times more productive. Less time spent digging folders, more time discussing care."
              </p>
              <div className="flex items-center gap-3">
                <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=100" alt="Client" className="h-10 w-10 rounded-full object-cover" />
                <div>
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">Dr. Evelyn Harper</h5>
                  <span className="text-[10px] text-slate-400">Cardiologist, Metro General</span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 space-y-4">
              <p className="text-sm italic text-slate-500 dark:text-slate-400 leading-relaxed">
                "We set up our hospital's emergency room with MedNexus QR lookup. In critical trauma admissions, we are able to pull vitals and medication conflicts within seconds. This has saved lives already."
              </p>
              <div className="flex items-center gap-3">
                <img src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=100" alt="Client" className="h-10 w-10 rounded-full object-cover" />
                <div>
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">Robert Vance</h5>
                  <span className="text-[10px] text-slate-400">ER Director, City Health</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ SECTION */}
      <section id="faq" className="py-20 sm:py-24 bg-slate-50/50 dark:bg-slate-900/20 border-t border-slate-200/50 dark:border-slate-800/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Clear answers to security, HIPAA guidelines, and patient access controls.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-darkCard overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left font-semibold text-slate-800 dark:text-slate-250 hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors text-sm sm:text-base outline-none"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`h-5 w-5 text-slate-450 dark:text-slate-500 transition-transform duration-250 ${activeFaq === idx ? 'rotate-180' : ''}`} />
                </button>

                {activeFaq === idx && (
                  <div className="px-6 pb-5 pt-1 text-slate-550 dark:text-slate-400 text-sm leading-relaxed border-t border-slate-50 dark:border-slate-850">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};
