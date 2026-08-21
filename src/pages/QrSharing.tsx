import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { getAuditLogs, getConnections, saveQrToken } from '../services/db';
import { 
  QrCode, 
  Clock, 
  Copy, 
  Check, 
  Trash2, 
  Sliders, 
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Database,
  Calendar,
  AlertTriangle,
  History,
  Building,
  UserCheck
} from 'lucide-react';

export const QrSharing: React.FC = () => {
  const { records, connections, grantConsent } = useMedicalRecords();
  const { user } = useAuth();
  
  // Form States
  const [selectedReportIds, setSelectedReportIds] = useState<string[]>([]);
  const [expiryOption, setExpiryOption] = useState<string>('3600'); // 1 hour in seconds
  const [customMinutes, setCustomMinutes] = useState('45');
  const [purpose, setPurpose] = useState('Consultation');
  const [doctorName, setDoctorName] = useState('Dr. Evelyn Harper');
  const [hospitalName, setHospitalName] = useState('Metro General Hospital');
  const [permissionLevel, setPermissionLevel] = useState('medical_reports');

  // Generated QR States
  const [activeToken, setActiveToken] = useState<any | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [revoked, setRevoked] = useState(false);

  // Access history states
  const [accessHistory, setAccessHistory] = useState<any[]>([]);

  useEffect(() => {
    // Populate default report selections on load
    if (records.length > 0) {
      setSelectedReportIds([records[0].id]);
    }

    // Load Access logs from audits
    const logs = getAuditLogs().filter(l => l.action.includes('Accessed') || l.action.includes('Scan') || l.action.includes('Bypass'));
    setAccessHistory(logs);
  }, [records]);

  // Countdown timer effect
  useEffect(() => {
    if (timeLeft <= 0) {
      if (activeToken) {
        setActiveToken((prev: any) => prev ? { ...prev, status: 'Expired' } : null);
      }
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft, activeToken]);

  const handleCheckboxChange = (id: string) => {
    setSelectedReportIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setRevoked(false);

    let durationSeconds = Number(expiryOption);
    if (expiryOption === 'custom') {
      durationSeconds = Number(customMinutes) * 60;
    }

    const tokenId = `qr_tok_${Date.now().toString().slice(-6)}`;
    
    // Simulate active QR Token
const token = {
  id: tokenId,

  patientId: user?.id,

  patientName: user?.fullName,

  reports: selectedReportIds,

  purpose,

  doctorName,

  hospitalName,

  permissionLevel,

  fileCount: selectedReportIds.length,

  status: 'Active',

  expiry: Date.now() + durationSeconds * 1000
};

saveQrToken(token);

setActiveToken(token);

setTimeLeft(durationSeconds); 
 
};

  const handleRevoke = () => {
    setActiveToken((prev: any) => prev ? { ...prev, status: 'Revoked' } : null);
    setTimeLeft(0);
    setRevoked(true);
  };

  const handleCopy = () => {
    setCopied(true);
    navigator.clipboard.writeText(`https://mednexus.ai/scan/override/${activeToken?.id}`);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (seconds: number) => {
    if (seconds <= 0) return "00:00:00";
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return [
      hrs.toString().padStart(2, '0'),
      mins.toString().padStart(2, '0'),
      secs.toString().padStart(2, '0')
    ].join(':');
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <QrCode className="h-7 w-7 text-primary-500" />
          Dynamic QR Consent Keys
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Generate temporary encrypted QR tokens. Clinicians can scan them to view only the files you whitelist, within the specified timeframe.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Generate QR Form */}
        <div className="lg:col-span-6 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Consent configuration</h3>
            <p className="text-xs text-slate-450 mt-0.5">Customise sharing permissions and expiration sliders.</p>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            {/* whitelisted files checkboxes */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Select Files to Include</label>
              <div className="max-h-32 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-50 dark:divide-slate-800/40">
                {records.length === 0 ? (
                  <p className="text-xs text-slate-400 py-2">No files available to share.</p>
                ) : (
                  records.map(rec => (
                    <label key={rec.id} className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-350 cursor-pointer pt-2 first:pt-0">
                      <input 
                        type="checkbox" 
                        checked={selectedReportIds.includes(rec.id)}
                        onChange={() => handleCheckboxChange(rec.id)}
                        className="rounded text-primary-555 border-slate-300 focus:ring-primary-500"
                      />
                      <span className="truncate flex-1">{rec.title}</span>
                      <span className="text-[9px] text-slate-400 font-mono capitalize">{rec.category.replace('_', ' ')}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            {/* Doctor and Hospital Selects */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Authorised Doctor</label>
                <select 
                  value={doctorName} 
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
                >
                  <option value="Dr. Evelyn Harper">Dr. Evelyn Harper</option>
                  <option value="Dr. Marcus Vance">Dr. Marcus Vance</option>
                  <option value="Dr. Sarah Chen">Dr. Sarah Chen</option>
                  <option value="Any Attending ER Doctor">Any ER Doctor</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wider block">Target Hospital</label>
                <select 
                  value={hospitalName} 
                  onChange={(e) => setHospitalName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
                >
                  <option value="Metro General Hospital">Metro General Hospital</option>
                  <option value="Mercy Medical Center">Mercy Medical Center</option>
                  <option value="City Health Clinic">City Health Clinic</option>
                  <option value="Any Emergency Facility">Any Emergency Facility</option>
                </select>
              </div>
            </div>

            {/* Expiry and Purpose Selects */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wider block">Duration of Access</label>
                <select 
                  value={expiryOption} 
                  onChange={(e) => setExpiryOption(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
                >
                  <option value="900">15 Minutes</option>
                  <option value="1800">30 Minutes</option>
                  <option value="3600">1 Hour</option>
                  <option value="21600">6 Hours</option>
                  <option value="86400">24 Hours</option>
                  <option value="259200">3 Days</option>
                  <option value="604800">7 Days</option>
                  <option value="custom">Custom Minutes</option>
                </select>
              </div>
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wider block">Purpose of Visit</label>
                <select 
                  value={purpose} 
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
                >
                  <option value="Consultation">Consultation</option>
                  <option value="Emergency">Emergency</option>
                  <option value="Hospital Admission">Hospital Admission</option>
                  <option value="Second Opinion">Second Opinion</option>
                  <option value="Insurance Verification">Insurance Verify</option>
                </select>
              </div>
            </div>

            {expiryOption === 'custom' && (
              <div className="space-y-1 animate-float-short">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Custom Minutes Expiration</label>
                <input 
                  type="number" 
                  value={customMinutes} 
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm text-center" 
                  min={1}
                  required
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Permission Level</label>
              <select 
                value={permissionLevel} 
                onChange={(e) => setPermissionLevel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-350"
              >
                <option value="basic">Basic Information Only</option>
                <option value="medical_reports">Medical Reports Selected</option>
                <option value="complete">Complete Medical History</option>
                <option value="emergency">Emergency Info Only (Allergies/Vitals)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={selectedReportIds.length === 0}
              className="w-full py-3.5 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md flex items-center justify-center gap-1.5 transition-all text-xs disabled:opacity-50"
            >
              <QrCode className="h-4.5 w-4.5" />
              <span>Generate Consent QR Code</span>
            </button>
          </form>
        </div>

        {/* Right Column: Generated QR Display */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm text-center space-y-5">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-250 pb-3 border-b border-slate-100 dark:border-slate-850">
              Active Consent Token
            </h3>

            {activeToken ? (
              <div className="space-y-5">
                {/* QR graphic with timer overlay */}
                <div className="relative h-44 w-44 mx-auto p-4 bg-white rounded-2xl border border-slate-150 shadow-inner flex items-center justify-center">
                  <svg 
                    viewBox="0 0 29 29" 
                    className={`w-full h-full ${activeToken.status === 'Expired' || activeToken.status === 'Revoked' ? 'opacity-10 grayscale' : ''}`}
                    style={{ imageRendering: 'pixelated' }}
                  >
                    <rect x="0" y="0" width="29" height="29" fill="white" />
                    
                    {/* Position detection outer squares */}
                    <rect x="0" y="0" width="7" height="7" fill="#0f172a" />
                    <rect x="1" y="1" width="5" height="5" fill="white" />
                    <rect x="2" y="2" width="3" height="3" fill="#0f172a" />

                    <rect x="22" y="0" width="7" height="7" fill="#0f172a" />
                    <rect x="23" y="1" width="5" height="5" fill="white" />
                    <rect x="24" y="2" width="3" height="3" fill="#0f172a" />

                    <rect x="0" y="22" width="7" height="7" fill="#0f172a" />
                    <rect x="1" y="23" width="5" height="5" fill="white" />
                    <rect x="2" y="24" width="3" height="3" fill="#0f172a" />

                    {/* Small alignment block */}
                    <rect x="18" y="18" width="5" height="5" fill="#0f172a" />
                    <rect x="19" y="19" width="3" height="3" fill="white" />
                    <rect x="20" y="20" width="1" height="1" fill="#0f172a" />

                    {/* Timing lines */}
                    <rect x="7" y="6" width="15" height="1" fill="#0f172a" />
                    <rect x="6" y="7" width="1" height="15" fill="#0f172a" />

                    {/* Simulated data blocks */}
                    <rect x="8" y="0" width="2" height="1" fill="#0f172a" />
                    <rect x="11" y="1" width="1" height="2" fill="#0f172a" />
                    <rect x="14" y="0" width="3" height="1" fill="#0f172a" />
                    <rect x="19" y="2" width="2" height="2" fill="#0f172a" />
                    
                    <rect x="9" y="8" width="1" height="1" fill="#0f172a" />
                    <rect x="10" y="10" width="2" height="1" fill="#0f172a" />
                    <rect x="8" y="12" width="1" height="3" fill="#0f172a" />
                    <rect x="12" y="14" width="2" height="2" fill="#0f172a" />
                    <rect x="15" y="11" width="1" height="1" fill="#0f172a" />
                    <rect x="16" y="13" width="3" height="1" fill="#0f172a" />
                    
                    <rect x="25" y="8" width="2" height="1" fill="#0f172a" />
                    <rect x="27" y="10" width="1" height="3" fill="#0f172a" />
                    <rect x="24" y="14" width="2" height="1" fill="#0f172a" />
                    <rect x="26" y="15" width="1" height="2" fill="#0f172a" />
                    
                    <rect x="0" y="8" width="2" height="1" fill="#0f172a" />
                    <rect x="3" y="11" width="1" height="2" fill="#0f172a" />
                    <rect x="1" y="15" width="2" height="1" fill="#0f172a" />
                    <rect x="4" y="16" width="1" height="3" fill="#0f172a" />

                    <rect x="9" y="24" width="2" height="2" fill="#0f172a" />
                    <rect x="13" y="22" width="1" height="3" fill="#0f172a" />
                    <rect x="15" y="26" width="3" height="1" fill="#0f172a" />
                    
                    <rect x="24" y="25" width="2" height="1" fill="#0f172a" />
                    <rect x="26" y="27" width="2" height="1" fill="#0f172a" />
                  </svg>
                  {/* Status Overlay */}
                  {activeToken.status !== 'Active' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm rounded-2xl">
                      <span className="text-xs font-black text-rose-500 uppercase tracking-widest px-3 py-1.5 border border-rose-500/50 rounded bg-rose-950/20">
                        {activeToken.status}
                      </span>
                    </div>
                  )}
                </div>

                {/* Expiration and timer */}
                {activeToken.status === 'Active' && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Key Expiration Countdown</span>
                    <span className="text-xl font-mono font-bold text-slate-800 dark:text-cyan-400">{formatTime(timeLeft)}</span>
                  </div>
                )}

                {/* Metadata stats */}
                <div className="text-xs space-y-1 text-slate-550 dark:text-slate-350 bg-slate-50/60 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-850/60 text-left max-w-sm mx-auto">
                  <div className="flex justify-between"><span>Token ID:</span> <span className="font-semibold">{activeToken.id}</span></div>
                  <div className="flex justify-between"><span>Sharing:</span> <span className="font-semibold">{activeToken.fileCount} Files</span></div>
                  <div className="flex justify-between"><span>Permissions:</span> <span className="font-semibold capitalize">{activeToken.permissionLevel.replace('_', ' ')}</span></div>
                  <div className="flex justify-between"><span>Doctor:</span> <span className="font-semibold">{activeToken.doctorName}</span></div>
                  <div className="flex justify-between"><span>Purpose:</span> <span className="font-semibold">{activeToken.purpose}</span></div>
                </div>

                {/* Controls */}
                {activeToken.status === 'Active' && (
                  <div className="flex items-center justify-center gap-2 max-w-sm mx-auto">
                    <button
                      onClick={handleCopy}
                      className="flex-1 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-350 flex items-center justify-center gap-1"
                    >
                      {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                      <span>{copied ? 'Copied' : 'Copy Key Link'}</span>
                    </button>
                    
                    <button
                      onClick={handleRevoke}
                      className="flex-1 py-2 rounded-xl bg-rose-650 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1 shadow-md shadow-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Revoke Access</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Clock className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="text-xs leading-relaxed max-w-xs mx-auto">Configure scope permissions and generate a temporary QR passcode for clinical use.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Access History table */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-250 pb-4 border-b border-slate-100 dark:border-slate-850">
          Consent Access History Log
        </h3>
        
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-550 dark:text-slate-400 min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                <th className="pb-3">Doctor / Practitioner</th>
                <th className="pb-3">Hospital Node</th>
                <th className="pb-3">Logged Date / Time</th>
                <th className="pb-3">Action details</th>
                <th className="pb-3">IP Address</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
              {accessHistory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">No access attempts logged in this sandbox session.</td>
                </tr>
              ) : (
                accessHistory.map((log) => {
                  const isBypass = log.action.includes('Bypass') || log.category === 'emergency';
                  return (
                    <tr key={log.id} className="py-3">
                      <td className="py-3 font-semibold text-slate-800 dark:text-slate-350">{log.actorName}</td>
                      <td className="py-3">{log.details.includes('Metro General') ? 'Metro General Hospital' : 'Mercy Medical Center'}</td>
                      <td className="py-3">{new Date(log.timestamp).toLocaleString()}</td>
                      <td className="py-3 truncate max-w-xs">{log.details}</td>
                      <td className="py-3 font-mono text-[10px]">{log.ipAddress}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          isBypass 
                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450' 
                            : 'bg-emerald-50 text-emerald-650 dark:bg-emerald-950/20 dark:text-emerald-450'
                        }`}>
                          {isBypass ? 'Bypass Alert' : 'Authorized'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
