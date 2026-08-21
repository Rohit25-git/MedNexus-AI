import React, { useState, useEffect } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import {
  getConsentRequests,
  saveConsentRequest,
  addAuditLog,
  saveConnection,
  getQrToken
} from '../services/db';
import { ConsentRequest, DoctorConnection } from '../types';
import { 
  QrCode, 
  Clock, 
  Check, 
  X, 
  Eye, 
  ExternalLink,
  ShieldCheck,
  Building,
  Sliders,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DoctorQrRequests: React.FC = () => {
  const { user } = useAuth();
  const { consentRequests } = useMedicalRecords();
  const navigate = useNavigate();

  // Selected filter tabs
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'expired'>('pending');
  const [requestsList, setRequestsList] = useState<ConsentRequest[]>([]);

  // Manual Scan States
  const [qrKeyInput, setQrKeyInput] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (user) {
      const reqs = getConsentRequests().filter(r => r.doctorId === user.id || r.doctorId === 'all');
      setRequestsList(reqs);
    }
  }, [user, consentRequests]);

  if (!user || user.role !== 'doctor') return null;

  const handleManualKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAccessClaim(qrKeyInput);
  };

  const handleAccessClaim = (tokenKey: string) => {
    setErrorMessage('');
    setSuccessMessage('');

    if (!tokenKey.trim()) {
      setErrorMessage('Please enter a valid consent key passcode.');
      return;
    }

    const key = tokenKey.trim().split("/").pop() || "";

    const token = getQrToken(key);
    if (!token) {
    setErrorMessage("Invalid QR Token");
    return;
}

localStorage.setItem(
    "current_qr_token",
    JSON.stringify(token)
);

if (!token) {
    setErrorMessage("Invalid or expired QR token.");
    return;
}
   // Create doctor-patient connection in DB
const newConn: DoctorConnection = {
  doctorId: user.id,

  patientId: token.patientId,
  patientName: token.patientName,

  doctorName: user.fullName,

  specialization: (user as any).specialization || "Cardiologist",
  hospitalName: (user as any).hospitalName || "Metro General Hospital",

  email: user.email,
  phone: user.phone,

  status: "active",
  grantedAt: new Date().toISOString(),

  permissions: [token.permissionLevel] as any
};

saveConnection(newConn);

// Store currently scanned QR token
localStorage.setItem(
  "current_qr_token",
  JSON.stringify(token)
);

// Audit log
addAuditLog(
  "QR Scan Success",
  "consent",
  user.fullName,
  "doctor",
  `Dr. ${user.fullName} linked patient ${token.patientName} using consent token "${key}".`
);

// Success message
setSuccessMessage(
  `Key verified! Linked patient ${token.patientName}. Redirecting to records...`
);

// Redirect to patient records
setTimeout(() => {
  navigate("/dashboard/doctor/patients");
}, 2000);
};

  const handleApprove = (req: ConsentRequest) => {
    // Approve request (simulate patient whitelisting it, or doctor claiming it)
    const updated = {
      ...req,
      status: 'approved' as const
    };
    saveConsentRequest(updated);

    // Create doctor-patient connection key in DB
    const newConn: DoctorConnection = {
  doctorId: user.id,

  patientId: req.patientId,
  patientName: req.patientName,

  doctorName: user.fullName,

  specialization: (user as any).specialization,
  hospitalName: (user as any).hospitalName,

  email: user.email,
  phone: user.phone,

  status: "active",
  grantedAt: new Date().toISOString(),

  permissions: req.requestedPermissions as any
};
    saveConnection(newConn);

    addAuditLog(
      'QR Request Approved',
      'consent',
      user.fullName,
      'doctor',
      `Approved access request token ${req.id} for patient ${req.patientName}.`
    );

    // Reload list
    window.location.reload();
  };

  const handleReject = (req: ConsentRequest) => {
    const updated = {
      ...req,
      status: 'rejected' as const
    };
    saveConsentRequest(updated);

    addAuditLog(
      'QR Request Rejected',
      'consent',
      user.fullName,
      'doctor',
      `Rejected QR token access link ${req.id} for patient ${req.patientName}.`
    );
    window.location.reload();
  };

  const filteredRequests = requestsList.filter(r => {
    if (activeTab === 'pending') return r.status === 'pending';
    if (activeTab === 'approved') return r.status === 'approved';
    return r.status === 'rejected';
  });

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <QrCode className="h-7 w-7 text-primary-500" />
          QR Consent Access Requests
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review pending digital token whitelists issued by patients or request immediate diagnostic ledger scopes.
        </p>
      </div>

      {/* QR Access Console (Manual Entry & Simulated Camera Scan) */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-primary-500 animate-pulse" />
          <h3 className="font-bold text-slate-800 dark:text-slate-250 text-sm">Patient QR Consent Scanner</h3>
        </div>
        <p className="text-xs text-slate-505 dark:text-slate-400 font-sans leading-relaxed">
          Verify temporary whitelisted patient tokens. Type the consent key directly or select "Simulate Camera Scan" to mock device camera reads.
        </p>

        {errorMessage && (
          <div className="p-3.5 bg-rose-500/5 border border-rose-500/10 text-rose-650 dark:text-rose-400 text-xs rounded-xl font-bold animate-float-short">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/10 text-emerald-650 dark:text-emerald-400 text-xs rounded-xl font-bold animate-float-short">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleManualKeySubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Enter Patient QR Consent Key (e.g. qr_tok_patient)"
            value={qrKeyInput}
            onChange={(e) => setQrKeyInput(e.target.value)}
            className="flex-1 px-4 py-3 rounded-xl border border-slate-250 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
            required
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-5 py-3 bg-primary-600 hover:bg-primary-500 text-white font-bold rounded-xl text-xs shadow-md transition-colors"
            >
              Verify & Link
            </button>
            <button
              type="button"
              onClick={() => setIsScannerOpen(true)}
              className="px-4 py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-350 font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5"
            >
              <QrCode className="h-4.5 w-4.5" />
              <span>Simulate Camera Scan</span>
            </button>
          </div>
        </form>

        {isScannerOpen && (
          <div className="p-6 rounded-2xl border border-slate-250 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/50 space-y-4 animate-float-short text-center">
            <div className="relative w-48 h-48 mx-auto border-4 border-primary-500/50 rounded-xl overflow-hidden flex items-center justify-center bg-black/40">
              {/* Scan grid animations */}
              <div className="absolute inset-x-0 h-0.5 bg-cyan-400 animate-bounce top-0"></div>
              <QrCode className="h-16 w-16 text-white/40" />
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">Camera view simulation active...</span>
            
            <div className="space-y-2 max-w-sm mx-auto">
              <span className="text-[10px] font-bold text-slate-450 uppercase block">Found Nearby Patient Beacons:</span>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <button
                  type="button"
                  onClick={() => handleAccessClaim('qr_tok_patient')}
                  className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard hover:bg-slate-50 rounded-lg text-slate-700 dark:text-slate-300 font-bold"
                >
                  Scan Rohit Jenkins QR
                </button>
                <button
                  type="button"
                  onClick={() => setIsScannerOpen(false)}
                  className="p-2 border border-rose-250 text-rose-500 bg-rose-500/5 hover:bg-rose-500/10 rounded-lg font-bold"
                >
                  Cancel Scan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-1.5">
        {[
          { id: 'pending', label: 'Pending Approvals' },
          { id: 'approved', label: 'Approved Keys' },
          { id: 'expired', label: 'Expired / Rejected' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${
              activeTab === t.id
                ? 'border-primary-500 text-primary-600 dark:text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Requests table list */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
        <div className="space-y-4">
          {filteredRequests.length === 0 ? (
            <p className="text-center py-10 text-slate-400 text-xs">No QR access requests listed in this tab.</p>
          ) : (
            filteredRequests.map(req => {
              const isPending = req.status === 'pending';
              const isApproved = req.status === 'approved';

              return (
                <div 
                  key={req.id} 
                  className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs"
                >
                  <div className="flex gap-3 items-start">
                    <div className="h-9 w-9 rounded-xl bg-primary-500/10 text-primary-500 flex items-center justify-center flex-shrink-0">
                      <QrCode className="h-5.5 w-5.5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-850 dark:text-white leading-tight">Patient: {req.patientName}</h4>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Purpose: {req.reason}</span>
                      
                      <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[9px] font-bold">
                        <span className="flex items-center gap-0.5 text-slate-400 font-sans font-normal"><Building className="h-3 w-3" /> {(req as any).hospitalName || 'Metro General Hospital'}</span>
                        <span className="text-slate-300 dark:text-slate-800">|</span>
                        <span className="capitalize text-slate-500 dark:text-slate-400">Permissions: {req.requestedPermissions.join(', ').replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    {/* Controls */}
                    {isPending ? (
                      <>
                        <button
                          onClick={() => handleApprove(req)}
                          className="px-3.5 py-1.5 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-bold flex items-center gap-0.5"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Approve Access</span>
                        </button>
                        <button
                          onClick={() => handleReject(req)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-500 hover:bg-rose-500/5"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : isApproved ? (
                      <>
                        <span className="text-[10px] font-semibold text-emerald-500 flex items-center gap-0.5 mr-2">
                          <Clock className="h-3.5 w-3.5" />
                          Active (Expires in 2 hours)
                        </span>
                        <button
                          onClick={() => navigate('/dashboard/doctor/patients')}
                          className="px-3 py-1.5 rounded-lg border border-slate-250 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 font-bold flex items-center gap-1 text-slate-700 dark:text-slate-300"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Vault</span>
                        </button>
                      </>
                    ) : (
                      <span className="text-slate-400 capitalize">{req.status}</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
