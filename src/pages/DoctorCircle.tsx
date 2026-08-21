import React, { useState, useEffect } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import { getUsers, saveUser, addAuditLog, getConnections, saveConnection } from '../services/db';
import { DoctorProfile, DoctorConnection } from '../types';
import { OTHER_DOCTORS, DEFAULT_DOCTOR } from '../constants/dummyData';
import { 
  Users, 
  Search, 
  UserPlus, 
  ShieldCheck, 
  Star, 
  Sliders, 
  ArrowRight,
  ShieldAlert,
  Clock,
  UserCheck,
  Building,
  MapPin,
  Trash2,
  Lock,
  Play,
  Pause,
  Edit2
} from 'lucide-react';

export const DoctorCircle: React.FC = () => {
  const { user } = useAuth();
  const { connections, grantConsent, revokeConsent } = useMedicalRecords();
  
  // Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [hospitalFilter, setHospitalFilter] = useState('all');
  
  // All doctors query
  const [allDoctors, setAllDoctors] = useState<DoctorProfile[]>([]);
  
  // Request Modal States
  const [requestDoc, setRequestDoc] = useState<DoctorProfile | null>(null);
  const [permScopes, setPermScopes] = useState<string[]>(['read_records']);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [connectSuccessId, setConnectSuccessId] = useState<string | null>(null);

  // Edit Perms States
  const [editingDocConn, setEditingDocConn] = useState<DoctorConnection | null>(null);

  useEffect(() => {
    // Seed all doctors list
    const users = getUsers().filter(u => u.role === 'doctor') as DoctorProfile[];
    setAllDoctors(users);
  }, [connections]);

  if (!user || user.role !== 'patient') return null;

  // Filter search
  const filteredDoctors = allDoctors.filter(doc => {
    const matchesSearch = doc.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      doc.hospitalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty = specialtyFilter === 'all' || doc.specialization === specialtyFilter;
    const matchesHospital = hospitalFilter === 'all' || doc.hospitalName === hospitalFilter;
    return matchesSearch && matchesSpecialty && matchesHospital;
  });

  const handleConnectClick = (doc: DoctorProfile) => {
    setRequestDoc(doc);
    setPermScopes(['read_records']);
  };

  const handleSendRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestDoc) return;

    const doc = requestDoc;
    setRequestDoc(null);
    setConnectingId(doc.id);

    // Simulate doctor receiving connection request and accepting after 2 seconds
    setTimeout(() => {
      // Create connection
      const grantedAt = new Date().toISOString();
      const newConn: DoctorConnection = {
        doctorId: doc.id,
        doctorName: doc.fullName,
        specialization: doc.specialization,
        hospitalName: doc.hospitalName,
        email: doc.email,
        phone: doc.phone,
        photo: doc.photo,
        status: 'active',
        grantedAt,
        permissions: permScopes as any
      };
      
      saveConnection(newConn);
      
      addAuditLog(
        'Doctor Connected',
        'consent',
        user.fullName,
        'patient',
        `Linked trusted doctor relationship with ${doc.fullName} (${doc.specialization}).`
      );

      setConnectingId(null);
      setConnectSuccessId(doc.id);
      setTimeout(() => setConnectSuccessId(null), 3000);
      
      // Force trigger state reload inside context or local
      window.location.reload(); // simple bypass to sync context
    }, 2000);
  };

  const handlePauseToggle = (conn: DoctorConnection) => {
    const updatedStatus: 'active' | 'revoked' = conn.status === 'active' ? 'revoked' : 'active';
    const updated = {
      ...conn,
      status: updatedStatus
    };
    saveConnection(updated);

    addAuditLog(
      updatedStatus === 'revoked' ? 'Pause Access' : 'Resume Access',
      'consent',
      user.fullName,
      'patient',
      `${updatedStatus === 'revoked' ? 'Paused' : 'Resumed'} medical ledger access for ${conn.doctorName}.`
    );
    window.location.reload();
  };

  const handleEditPermsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDocConn) return;

    saveConnection(editingDocConn);
    addAuditLog(
      'Edit Permissions',
      'consent',
      user.fullName,
      'patient',
      `Modified permission scopes for ${editingDocConn.doctorName}.`
    );
    setEditingDocConn(null);
    window.location.reload();
  };

  const activeConns = connections.filter(c => c.status === 'active' || c.status === 'revoked');
  const activeConnIds = activeConns.map(c => c.doctorId);

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <Users className="h-7 w-7 text-primary-500" />
          My Healthcare Circle
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Link registered family doctors, review permission access logs, or suspend specialist keys.
        </p>
      </div>

      {/* 1. MY HEALTHCARE CIRCLE LIST */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
          Connected Circle ({activeConns.length})
        </h3>
        
        {activeConns.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">
            No doctors formally connected to your profile. Use the registry directory below to search and connect.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeConns.map(conn => {
              const isPaused = conn.status === 'revoked';
              return (
                <div key={conn.doctorId} className="p-4 rounded-2xl border border-slate-150 dark:border-slate-800/80 bg-slate-50/20 dark:bg-slate-900/10 space-y-4 shadow-sm relative group">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {conn.photo ? (
                        <img src={conn.photo} alt={conn.doctorName} className="h-11 w-11 rounded-full object-cover border border-primary-500/10" />
                      ) : (
                        <div className="h-11 w-11 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">D</div>
                      )}
                      <div>
                        <h4 className="text-xs font-bold text-slate-850 dark:text-white leading-snug">{conn.doctorName}</h4>
                        <span className="text-[10px] text-slate-400 block">{conn.specialization} &bull; {conn.hospitalName}</span>
                      </div>
                    </div>
                    
                    <span className={`text-[8px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                      isPaused ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/25 dark:text-amber-450' : 'bg-emerald-50 text-emerald-650 dark:bg-emerald-950/25 dark:text-emerald-450'
                    }`}>
                      {isPaused ? 'Access Paused' : 'Connected'}
                    </span>
                  </div>

                  {/* Scopes list */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {conn.permissions.map(scope => (
                      <span key={scope} className="text-[8px] font-bold px-2 py-0.5 rounded bg-white dark:bg-darkBg border border-slate-150 dark:border-slate-800 capitalize text-slate-500 dark:text-slate-400">
                        {scope.replace('_', ' ')}
                      </span>
                    ))}
                  </div>

                  {/* Connection info */}
                  <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-150 dark:border-slate-850 flex justify-between items-center">
                    <span>Connected since: {conn.grantedAt ? new Date(conn.grantedAt).toLocaleDateString() : '2026-07-10'}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingDocConn(conn)}
                        className="p-1 text-slate-400 hover:text-primary-500"
                        title="Edit scopes"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handlePauseToggle(conn)}
                        className="p-1 text-slate-450 hover:text-amber-500"
                        title={isPaused ? "Resume Access" : "Pause Access"}
                      >
                        {isPaused ? <Play className="h-3.5 w-3.5 fill-current" /> : <Pause className="h-3.5 w-3.5 fill-current" />}
                      </button>
                      <button
                        onClick={() => revokeConsent(conn.doctorId)}
                        className="p-1 text-slate-400 hover:text-red-500"
                        title="Remove doctor"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. REGISTRY DIRECTORY SEARCH */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-6">
        <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-250">Practitioner Registry Directory</h3>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-450" />
            <input
              type="text"
              placeholder="Search by name, clinic, specialty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9.5 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs transition-colors"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
            >
              <option value="all">Specialties</option>
              <option value="Cardiologist">Cardiologist</option>
              <option value="Pulmonologist">Pulmonologist</option>
              <option value="General Physician">General Physician</option>
            </select>

            <select
              value={hospitalFilter}
              onChange={(e) => setHospitalFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
            >
              <option value="all">Hospitals</option>
              <option value="Metro General Hospital">Metro General</option>
              <option value="Mercy Medical Center">Mercy Medical</option>
              <option value="City Health Clinic">City Health</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDoctors.map(doc => {
            const isConnected = activeConnIds.includes(doc.id);
            const isConnecting = connectingId === doc.id;
            const isSuccess = connectSuccessId === doc.id;

            return (
              <div key={doc.id} className="p-5 rounded-2xl border border-slate-150 dark:border-slate-800 bg-white dark:bg-darkCard/50 hover:bg-slate-50/20 dark:hover:bg-darkCard transition-all shadow-sm flex flex-col justify-between h-48">
                <div className="flex items-start gap-3">
                  {doc.photo ? (
                    <img src={doc.photo} alt={doc.fullName} className="h-10 w-10 rounded-full object-cover border border-primary-500/10" />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">D</div>
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-slate-850 dark:text-white leading-tight">{doc.fullName}</h4>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{doc.specialization}</span>
                    
                    <span className="text-[9px] text-slate-455 mt-1 block flex items-center gap-0.5"><Building className="h-3 w-3" /> {doc.hospitalName}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-850 text-[10px] text-slate-400">
                  <div className="flex items-center gap-0.5 text-amber-550">
                    <Star className="h-3 w-3 fill-current" />
                    <span className="font-bold text-slate-700 dark:text-slate-350">4.8</span>
                  </div>
                  <span>{doc.experience} Years Exp</span>
                </div>

                {/* Connection button */}
                <button
                  onClick={() => handleConnectClick(doc)}
                  disabled={isConnected || isConnecting || isSuccess}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all mt-3.5 flex items-center justify-center gap-1 ${
                    isConnected
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                      : isConnecting
                        ? 'bg-primary-50 dark:bg-primary-950/20 text-primary-500 cursor-wait'
                        : isSuccess
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600'
                          : 'bg-primary-600 hover:bg-primary-500 text-white shadow-sm hover:shadow-md'
                  }`}
                >
                  {isConnecting ? (
                    <>
                      <span className="h-3.5 w-3.5 rounded-full border-2 border-primary-500 border-t-transparent animate-spin"></span>
                      <span>Request Sent...</span>
                    </>
                  ) : isSuccess ? (
                    <span>✓ Connected</span>
                  ) : isConnected ? (
                    <span>✓ Already in Circle</span>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      <span>Link Doctor Key</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. REQUEST ACCESS MODAL */}
      {requestDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-5 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Configure Doctor Permissions</h3>
              <button onClick={() => setRequestDoc(null)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            <form onSubmit={handleSendRequest} className="space-y-4">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 text-xs flex items-center gap-3">
                {requestDoc.photo ? (
                  <img src={requestDoc.photo} alt={requestDoc.fullName} className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <div className="h-9 w-9 bg-primary-100 flex items-center justify-center font-bold">D</div>
                )}
                <div>
                  <h4 className="font-bold">{requestDoc.fullName}</h4>
                  <span className="text-[10px] text-slate-400">{requestDoc.specialization} &bull; {requestDoc.hospitalName}</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Scope of Permissions</label>
                <div className="space-y-2">
                  <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={permScopes.includes('read_records')}
                      onChange={() => {
                        setPermScopes(prev => prev.includes('read_records') ? prev.filter(p => p !== 'read_records') : [...prev, 'read_records']);
                      }}
                      className="mt-0.5 rounded text-primary-500" 
                    />
                    <div>
                      <span className="font-bold block">Medical Records Vault</span>
                      <span className="text-[10px] text-slate-400">Allows viewing diagnostic timelines and OCR files.</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={permScopes.includes('write_prescriptions')}
                      onChange={() => {
                        setPermScopes(prev => prev.includes('write_prescriptions') ? prev.filter(p => p !== 'write_prescriptions') : [...prev, 'write_prescriptions']);
                      }}
                      className="mt-0.5 rounded text-primary-500" 
                    />
                    <div>
                      <span className="font-bold block">Write Prescriptions & notes</span>
                      <span className="text-[10px] text-slate-400">Allows issuing refills and writing clinical summaries.</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={permScopes.includes('emergency_access')}
                      onChange={() => {
                        setPermScopes(prev => prev.includes('emergency_access') ? prev.filter(p => p !== 'emergency_access') : [...prev, 'emergency_access']);
                      }}
                      className="mt-0.5 rounded text-primary-500" 
                    />
                    <div>
                      <span className="font-bold block">Emergency Bypass Whitelist</span>
                      <span className="text-[10px] text-slate-400">Allows immediate override bypass access in regional trauma admissions.</span>
                    </div>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md flex items-center justify-center gap-1.5 transition-all text-xs"
              >
                <span>Authorize & Send Connection Link</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. EDIT PERMISSIONS MODAL */}
      {editingDocConn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-5 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Edit Permissions Scopes</h3>
              <button onClick={() => setEditingDocConn(null)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            <form onSubmit={handleEditPermsSubmit} className="space-y-4">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-350">Doctor: {editingDocConn.doctorName}</h4>
              
              <div className="space-y-2">
                <label className="flex items-start gap-2 text-xs cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={editingDocConn.permissions.includes('read_records')}
                    onChange={() => {
                      const updatedPerms = editingDocConn.permissions.includes('read_records') 
                        ? editingDocConn.permissions.filter(p => p !== 'read_records') 
                        : [...editingDocConn.permissions, 'read_records'];
                      setEditingDocConn({ ...editingDocConn, permissions: updatedPerms as any });
                    }}
                    className="mt-0.5 rounded text-primary-500" 
                  />
                  <div>
                    <span className="font-bold block">Read Records Vault</span>
                    <span className="text-[10px] text-slate-400">Enables viewing diagnostic timelines and OCR files.</span>
                  </div>
                </label>

                <label className="flex items-start gap-2 text-xs cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={editingDocConn.permissions.includes('write_prescriptions')}
                    onChange={() => {
                      const updatedPerms = editingDocConn.permissions.includes('write_prescriptions') 
                        ? editingDocConn.permissions.filter(p => p !== 'write_prescriptions') 
                        : [...editingDocConn.permissions, 'write_prescriptions'];
                      setEditingDocConn({ ...editingDocConn, permissions: updatedPerms as any });
                    }}
                    className="mt-0.5 rounded text-primary-500" 
                  />
                  <div>
                    <span className="font-bold block">Write Prescriptions & notes</span>
                    <span className="text-[10px] text-slate-400">Allows issuing refills and writing clinical summaries.</span>
                  </div>
                </label>

                <label className="flex items-start gap-2 text-xs cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={editingDocConn.permissions.includes('emergency_access')}
                    onChange={() => {
                      const updatedPerms = editingDocConn.permissions.includes('emergency_access') 
                        ? editingDocConn.permissions.filter(p => p !== 'emergency_access') 
                        : [...editingDocConn.permissions, 'emergency_access'];
                      setEditingDocConn({ ...editingDocConn, permissions: updatedPerms as any });
                    }}
                    className="mt-0.5 rounded text-primary-500" 
                  />
                  <div>
                    <span className="font-bold block">Emergency Bypass Whitelist</span>
                    <span className="text-[10px] text-slate-400">Adds bypass override permission whitelists.</span>
                  </div>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md flex items-center justify-center gap-1.5 transition-all text-xs"
              >
                <span>Save Consent Scope Updates</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
