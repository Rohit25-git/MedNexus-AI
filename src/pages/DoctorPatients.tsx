import React, { useState, useEffect } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import {
  getRecords,
  saveRecord,
  addAuditLog,
  getUsers,
  getConnections,
  getVitals
} from '../services/db';
import {
  MedicalRecord,
  UserProfile,
  PatientProfile,
  DoctorConnection,
  VitalRecord
} from '../types';
import { aiService } from '../services/aiService';
import { 
  Search, 
  User, 
  FileText, 
  Calendar, 
  Activity, 
  ShieldAlert, 
  ShieldCheck,
  Brain,
  History,
  Clock,
  Heart,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  CheckCircle,
  Eye,
  Plus,
  ClipboardList,
  ArrowRight,
  ChevronRight
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export const DoctorPatients: React.FC = () => {
  const { user } = useAuth();
  const { connections, vitals, consentRequests } = useMedicalRecords();
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  
  // Tab within patient profile
  const [activeProfileTab, setActiveProfileTab] = useState('records');

  // Search Results
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  
  // PDF Viewer Controls
  const [zoomLevel, setZoomLevel] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [viewingRecord, setViewingRecord] = useState<MedicalRecord | null>(null);

  // New Consultation Note state
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newObservations, setNewObservations] = useState('');
  const [newMeds, setNewMeds] = useState('');
  const [newTests, setNewTests] = useState('');
  const [lifestyleAdvice, setLifestyleAdvice] = useState('');
  const [nextAppDate, setNextAppDate] = useState('');
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [noteSuccess, setNoteSuccess] = useState(false);

  // Doctor Clinical Notes List
  const [clinicalNotes, setClinicalNotes] = useState<any[]>([]);
const [aiLoading, setAiLoading] = useState(false);
const [aiResponse, setAiResponse] = useState('');

  useEffect(() => {
    // Populate patient profiles in database
    const allUsers = getUsers();
    const patientUsers = allUsers.filter(u => u.role === 'patient') as PatientProfile[];
    setPatients(patientUsers);
  }, []);
  

  useEffect(() => {
    // Seed doctor notes for the patient
    if (selectedPatientId) {
      setClinicalNotes([
        { 
          id: 'note-1', 
          date: '2026-07-05', 
          author: user?.fullName || 'Dr. Evelyn Harper', 
          diagnosis: 'Chronic Bronchitis / Asthma Flare', 
          observations: 'Patient reports shortness of breath during cardio drills. Wheezing noted on chest auscultation.',
          meds: 'Budesonide 180mcg (1 puff daily), Albuterol (PRN)',
          tests: 'Pulmonary Function Spirometry',
          lifestyle: 'Avoid cold aerobic workouts; carry rescue inhaler.'
        }
      ]);
    }
  }, [selectedPatientId]);

  if (!user || user.role !== 'doctor') return null;

  // Filter patients by query
  const filteredPatients = patients.filter(p => 
    p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.phone && p.phone.includes(searchQuery))
  );

const selectedPatient = patients.find(p => p.id === selectedPatientId);

console.log(JSON.stringify(selectedPatient, null, 2));

  // Query records and vitals for this specific patient
  const qrToken = JSON.parse(
    localStorage.getItem("current_qr_token") || "null"
);

const patientRecords = selectedPatient
    ? getRecords().filter(record => {
        // Record must belong to selected patient
        if (record.patientId !== selectedPatient.id) return false;

        // Record must be organized
        if (record.status !== "organized") return false;

        // If doctor accessed through QR, only show selected reports
        if (qrToken) {
            return qrToken.reports.includes(record.id);
        }

        // Otherwise show all records (normal consent connection)
        return true;
    })
    : [];

  const patientVitals: VitalRecord[] = selectedPatient
  ? getVitals(selectedPatient.id)
  : [];
  console.log("Selected Patient:", selectedPatient);
  console.log("Patient Vitals:", patientVitals);
  // Check if doctor has active connection to patient
  const hasConsent = selectedPatient 
    ? getConnections().some(c => c.doctorId === user.id && c.status === 'active')
    : false;

  const handleSaveConsultation = (e: React.FormEvent, finalize: boolean) => {
    e.preventDefault();
    if (!selectedPatient) return;

    setIsFinalizing(true);
    
    setTimeout(() => {
      const newNote = {
        id: `note-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        author: user.fullName,
        diagnosis: newDiagnosis,
        observations: newObservations,
        meds: newMeds,
        tests: newTests,
        lifestyle: lifestyleAdvice,
        isDraft: !finalize
      };

      setClinicalNotes(prev => [newNote, ...prev]);
      setNewDiagnosis('');
      setNewObservations('');
      setNewMeds('');
      setNewTests('');
      setLifestyleAdvice('');
      
      setIsFinalizing(false);
      setNoteSuccess(true);
      setTimeout(() => setNoteSuccess(false), 3000);

      addAuditLog(
        finalize ? 'Finalize Consultation Note' : 'Save Note Draft',
        'medical_record',
        user.fullName,
        'doctor',
        `${finalize ? 'Finalized' : 'Saved draft'} consultation summary for patient ${selectedPatient.fullName}.`
      );
    }, 1200);
  };
 console.log(selectedPatient);

const chartData = patientVitals.map((v) => ({
  date: new Date(v.date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  }),
  bpSys: v.bloodPressureSys,
  bpDia: v.bloodPressureDia,
  hr: v.heartRate,
  sugar: v.bloodSugar ?? 0,
}));

const latestVital =
  patientVitals.length > 0
    ? patientVitals[patientVitals.length - 1]
    : null;

const averageHeartRate =
  patientVitals.length > 0
    ? Math.round(
        patientVitals.reduce((sum, v) => sum + v.heartRate, 0) /
          patientVitals.length
      )
    : 0;

const latestGlucose = latestVital?.bloodSugar ?? 0;

const askAI = async (question: string) => {
  if (!selectedPatient) return;

  setAiLoading(true);

  try {
    const patientContext = `
Patient Name: ${selectedPatient.fullName}
Patient ID: ${selectedPatient.id}

Medical Records:
${patientRecords.map(r => `${r.title} (${r.date})`).join("\n")}
`;

    const response = await fetch(
      "http://localhost:8000/api/v1/ai/assistant",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patient_context: patientContext,
          question: question,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Request failed");
    }

    const data = await response.json();
    setAiResponse(data.answer);
  } catch (error) {
    console.error(error);
    setAiResponse("Unable to connect to AI server.");
  }

  setAiLoading(false);
};
  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <User className="h-7 w-7 text-primary-500" />
          Patient Registry Directory
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Lookup patient files using global ledger IDs, phone connections, or dynamic QR scans.
        </p>
      </div>

      {/* PATIENT SEARCH WINDOW */}
      {!selectedPatientId ? (
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-6">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Patient Name, ID (e.g. pat-001), Phone number, or ABDM ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11.5 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm focus:border-primary-500"
            />
          </div>

          <div className="space-y-4">
            <h4 className="font-extrabold text-[10px] uppercase tracking-wider text-slate-400">Search Results</h4>
            {filteredPatients.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No patient matches found.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPatients.map(p => (
                  <div key={p.id} className="p-4 rounded-2xl border border-slate-150 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 flex justify-between items-center shadow-sm">
                    <div className="flex items-center gap-3">
                      {p.photo ? (
                        <img src={p.photo} alt={p.fullName} className="h-10 w-10 rounded-full object-cover" />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-650 font-bold">P</div>
                      )}
                      <div>
                        <h4 className="text-xs font-bold text-slate-850 dark:text-white leading-tight">{p.fullName}</h4>
                        <span className="text-[10px] text-slate-450 block mt-0.5">ID: {p.id} &bull; Blood: {p.bloodGroup || 'O+'}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedPatientId(p.id)}
                      className="px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-white font-bold text-[10px] shadow-sm flex items-center gap-0.5"
                    >
                      <span>Profile</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* PATIENT PROFILE DASHBOARD VIEW */
        <div className="space-y-6">
          <button 
            onClick={() => { setSelectedPatientId(null); setViewingRecord(null); }}
            className="text-xs font-bold text-slate-500 hover:text-slate-750 flex items-center gap-0.5"
          >
            &larr; Back to Patient List
          </button>

          {/* Demographic Card header */}
          {selectedPatient && (
            <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-4">
                {selectedPatient.photo ? (
                  <img src={selectedPatient.photo} alt={selectedPatient.fullName} className="h-16 w-16 rounded-2xl object-cover border border-slate-100" />
                ) : (
                  <div className="h-16 w-16 rounded-2xl bg-primary-100 flex items-center justify-center font-bold text-xl text-primary-650">P</div>
                )}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">{selectedPatient.fullName}</h2>
                    <span className="text-[8px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-500 dark:bg-rose-950/20 uppercase">
                      Blood Group: {selectedPatient.bloodGroup || 'O+'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-450">
                    Patient ID: {selectedPatient.id} &bull; Age: {(selectedPatient as any).age || '29'} &bull; Gender: {(selectedPatient as any).gender || 'Male'}
                  </p>
                  
                  {/* Chronic Warnings */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {((selectedPatient as any).medicalConditions || []).map((c: string) => (
                      <span key={c} className="text-[8px] font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 border border-rose-500/25 uppercase">
                        ⚠️ {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Status Flag */}
              <div className="text-right space-y-1">
                {hasConsent ? (
                  <span className="text-[10px] font-bold px-3 py-1 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-450 border border-emerald-500/10 flex items-center gap-1">
                    <ShieldCheck className="h-4 w-4" />
                    Consent Authorized
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-3 py-1 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450 border border-rose-500/10 flex items-center gap-1 animate-pulse">
                    <ShieldAlert className="h-4 w-4" />
                    Emergency Lock / No Active Consent
                  </span>
                )}
                <span className="text-[9px] text-slate-400 block mt-1">Trusted since: 2026-07-10</span>
              </div>
            </div>
          )}

          {/* Profile Navigation Tabs */}
          <div className="flex items-center gap-1 border-b border-slate-100 dark:border-slate-800/80 overflow-x-auto pb-1">
            {[
              { id: 'records', label: 'Medical Records', icon: FileText },
              { id: 'timeline', label: 'Timeline View', icon: History },
              { id: 'monitoring', label: 'Health Monitoring', icon: Activity },
              { id: 'notes', label: 'Consultation Notes', icon: ClipboardList }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveProfileTab(tab.id); setViewingRecord(null); }}
                  className={`px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                    activeProfileTab === tab.id
                      ? 'border-primary-500 text-primary-600 dark:text-cyan-400'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB CONTENTS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left/Main Column depending on Tab */}
            <div className="lg:col-span-8 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-5">
              
              {/* 1. RECORDS TAB */}
              {activeProfileTab === 'records' && (
                <div className="space-y-4">
                  {!hasConsent && (
                    <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-250/20 text-rose-800 dark:text-rose-455 text-xs flex items-start gap-2 leading-relaxed">
                      <AlertTriangle className="h-5 w-5 flex-shrink-0" />
                      <div>
                        <span className="font-bold block">Patient Private Vault Locked</span>
                        <p className="opacity-95 font-sans">
                          You do not currently possess active consent permissions to view this patient's medical records. Submit a QR request or utilize the **Emergency Bypass** flow from the emergency case portal if this is a clinical crisis.
                        </p>
                      </div>
                    </div>
                  )}

                  {hasConsent && patientRecords.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">No reports whitelisted in patient vault.</p>
                  ) : hasConsent && (
                    <div className="space-y-4">
                      {/* Document Viewer Split */}
                      {viewingRecord ? (
                        <div className="space-y-4 animate-float-short">
                          <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center text-xs">
                            <h4 className="font-bold">{viewingRecord.title}</h4>
                            <button onClick={() => setViewingRecord(null)} className="text-[10px] text-slate-400 hover:underline">Close Preview</button>
                          </div>

                          {/* Interactive preview area */}
                          <div className="p-8 border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 rounded-2xl h-80 flex items-center justify-center relative overflow-hidden">
                            <div 
                              className="text-center space-y-2 transition-transform duration-200"
                              style={{ 
                                transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)` 
                              }}
                            >
                              <FileText className="h-14 w-14 text-slate-400 mx-auto" />
                              <p className="text-xs text-slate-500 font-mono">{viewingRecord.fileName}</p>
                              <span className="text-[9px] text-slate-400 block">PDF SECURE MOCK VIEWER</span>
                            </div>

                            {/* Controls */}
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-xl bg-slate-950/70 text-white text-[10px] flex items-center gap-3.5 backdrop-blur-md">
                              <button onClick={() => setZoomLevel(prev => Math.max(50, prev - 25))} title="Zoom Out"><ZoomOut className="h-4 w-4" /></button>
                              <span>{zoomLevel}%</span>
                              <button onClick={() => setZoomLevel(prev => Math.min(200, prev + 25))} title="Zoom In"><ZoomIn className="h-4 w-4" /></button>
                              <div className="h-4 w-px bg-white/20"></div>
                              <button onClick={() => setRotation(prev => (prev + 90) % 360)} title="Rotate"><RotateCw className="h-4 w-4" /></button>
                              <button onClick={() => alert('Downloading whitelisted record...')} title="Download"><Download className="h-4 w-4" /></button>
                            </div>
                          </div>

                          {/* AI summary on document */}
                          {viewingRecord.aiInsights && (
                            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-850/60 text-xs space-y-3">
                              <div className="flex items-center gap-1 text-primary-500">
                                <Brain className="h-4 w-4" />
                                <span className="font-extrabold uppercase tracking-wider text-[9px]">AI OCR Diagnostic Inspector</span>
                              </div>
                              <p className="leading-relaxed font-sans opacity-95">{viewingRecord.aiInsights.summary}</p>
                              
                              {viewingRecord.aiInsights.abnormalValues && viewingRecord.aiInsights.abnormalValues.length > 0 && (
                                <div className="space-y-1 text-rose-600 dark:text-rose-455 font-bold">
                                  <span>Abnormal values flag:</span>
                                  <ul className="list-disc list-inside font-normal font-sans text-slate-500 dark:text-slate-400">
                                    {viewingRecord.aiInsights.abnormalValues.map((v, idx) => <li key={idx}>{v}</li>)}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {patientRecords.map(rec => (
                            <div key={rec.id} className="p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/10 flex justify-between items-center text-xs shadow-sm">
                              <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-xl bg-primary-500/10 text-primary-500 flex items-center justify-center flex-shrink-0">
                                  <FileText className="h-5.5 w-5.5" />
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-800 dark:text-white leading-tight">{rec.title}</h4>
                                  <span className="text-[10px] text-slate-400 block mt-0.5">{rec.date} &bull; {rec.fileSize} &bull; Category: {rec.category.toUpperCase()}</span>
                                </div>
                              </div>
                              <button
                                onClick={() => setViewingRecord(rec)}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 font-semibold text-[10px] flex items-center gap-1"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>Preview</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 2. TIMELINE TAB */}
              {activeProfileTab === 'timeline' && (
                <div className="space-y-4">
                  {!hasConsent ? (
                    <p className="text-xs text-rose-500 text-center py-6">Vault Locked. Cannot view health timeline.</p>
                  ) : patientRecords.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">Timeline empty.</p>
                  ) : (
                    <div className="relative border-l border-slate-100 dark:border-slate-800 pl-6 space-y-6">
                      {patientRecords.map(rec => (
                        <div key={rec.id} className="relative">
                          <span className="absolute -left-[29px] top-1.5 h-3.5 w-3.5 rounded-full border-4 border-white dark:border-darkCard bg-primary-500"></span>
                          <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">{rec.date}</span>
                            <h4 className="text-xs font-bold text-slate-800 dark:text-white">{rec.title}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">{rec.aiInsights?.summary}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 3. MONITORING TAB */}
{activeProfileTab === 'monitoring' && (
  <div className="space-y-6">
    {!hasConsent ? (
      <p className="text-xs text-rose-500 text-center py-6">
        Vault Locked. Vital trends unavailable.
      </p>
    ) : patientVitals.length === 0 ? (
      <p className="text-xs text-slate-400 py-6 text-center">
        No vital records logged for this patient.
      </p>
    ) : (
      <div className="space-y-6">

        {/* Blood Pressure Chart */}
        <div className="space-y-2">
          <span className="text-[9px] font-bold text-slate-450 uppercase block">
            Cardiovascular Trend (BP)
          </span>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />

                <XAxis
                dataKey="date"
                stroke="#888888"
                fontSize={9}
              />

              <YAxis
                stroke="#888888"
                fontSize={9}
              />

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#88888820"
              />

              <Tooltip contentStyle={{ fontSize: 10 }} />

              <Line
  type="monotone"
  dataKey="bpSys"
  stroke="#ef4444"
  strokeWidth={2}
  name="Systolic"
/>

<Line
  type="monotone"
  dataKey="bpDia"
  stroke="#3b82f6"
  strokeWidth={2}
  name="Diastolic"
/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Heart Rate / Glucose */}
        <div className="grid grid-cols-2 gap-4">

          <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-850 text-xs">
            <span className="text-[9px] font-bold text-slate-450 uppercase block mb-2">
              Average Heart Rate
            </span>

            <span className="text-lg font-bold block text-slate-850 dark:text-white">
              {averageHeartRate} bpm
            </span>

            <span className="text-[9px] text-emerald-500 mt-1 block">
              Normal Sinus Rhythm
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-850 text-xs">
            <span className="text-[9px] font-bold text-slate-450 uppercase block mb-2">
              Latest Blood Sugar
            </span>

            <span className="text-lg font-bold block text-slate-850 dark:text-white">
              {latestGlucose} mg/dL
            </span>

            <span className="text-[9px] text-emerald-500 mt-1 block">
              Latest Reading
            </span>
          </div>

        </div>

      </div>
    )}
  </div>
)}
              {/* 4. CLINICAL NOTES EDITOR */}
              {activeProfileTab === 'notes' && (
                <div className="space-y-6">
                  {/* Notes draft form */}
                  <form onSubmit={(e) => handleSaveConsultation(e, false)} className="space-y-4">
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">Add consultation Entry</h4>
                      <p className="text-[10px] text-slate-400">Save drafts or finalize records to ledger timeline.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase block">Diagnosis / Assessment</label>
                        <input
                          type="text"
                          placeholder="e.g. Mild asthma flare-up"
                          value={newDiagnosis}
                          onChange={(e) => setNewDiagnosis(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none focus:border-primary-500"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase block">Tests Recommended</label>
                        <input
                          type="text"
                          placeholder="Spirometry, Lipid panel"
                          value={newTests}
                          onChange={(e) => setNewTests(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none focus:border-primary-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase block">Observations & Chest Auscultation</label>
                      <textarea
                        placeholder="Log clinical observations, cough characteristics, wheezing patterns."
                        value={newObservations}
                        onChange={(e) => setNewObservations(e.target.value)}
                        rows={2}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none resize-none focus:border-primary-500"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase block">Prescribed Medications</label>
                      <input
                        type="text"
                        placeholder="Albuterol 90mcg (PRN), Budesonide 180mcg (1 daily)"
                        value={newMeds}
                        onChange={(e) => setNewMeds(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none focus:border-primary-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase block">Lifestyle Instructions</label>
                        <input
                          type="text"
                          placeholder="Limit cold cardio workouts"
                          value={lifestyleAdvice}
                          onChange={(e) => setLifestyleAdvice(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase block">Next Refill Ref consultation</label>
                        <input
                          type="date"
                          value={nextAppDate}
                          onChange={(e) => setNextAppDate(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none text-slate-700 dark:text-slate-350"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        type="submit"
                        disabled={isFinalizing}
                        className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 transition-all disabled:opacity-50"
                      >
                        Save Draft Log
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleSaveConsultation(e, true)}
                        disabled={isFinalizing}
                        className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold shadow-md disabled:opacity-50"
                      >
                        {isFinalizing ? 'Hashing Ledger...' : 'Finalize & Sign Note'}
                      </button>
                    </div>

                    {noteSuccess && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-[10px] text-center font-bold">
                        ✓ consultation note processed.
                      </div>
                    )}
                  </form>

                  {/* Previous consultation notes list */}
                  <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                    <span className="text-[9px] font-bold text-slate-400 uppercase block">Historical Logs</span>
                    {clinicalNotes.map(note => (
                      <div key={note.id} className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-850 space-y-2">
                        <div className="flex justify-between items-center text-[10px] text-slate-400">
                          <span className="font-bold flex items-center gap-0.5"><Clock className="h-3 w-3" /> {note.date}</span>
                          <span>Author: {note.author}</span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-white leading-tight">Diagnosis: {note.diagnosis}</h4>
                        <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed font-sans">{note.observations}</p>
                        
                        <div className="grid grid-cols-2 gap-3 text-[10px] pt-2 border-t border-slate-200/40 dark:border-slate-800/40">
                          <div>
                            <span className="font-bold block text-slate-450">Prescribed:</span>
                            <span className="text-slate-655 dark:text-slate-350">{note.meds || 'None'}</span>
                          </div>
                          <div>
                            <span className="font-bold block text-slate-450">Recommended Tests:</span>
                            <span className="text-slate-655 dark:text-slate-350">{note.tests || 'None'}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}

            </div>

            {/* Right Column: AI Assistant for Doctor */}
            <div className="lg:col-span-4 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-primary-500">
                <Brain className="h-5 w-5 animate-pulse" />
                <h3 className="font-extrabold text-xs uppercase tracking-wider">Clinician AI Assistant</h3>
              </div>

              <div className="space-y-3.5 text-xs text-slate-650 dark:text-slate-350">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850">
                  <span className="font-bold block text-slate-850 dark:text-white mb-1">Grounded Patient Context</span>
                  <p className="text-[10px] leading-relaxed font-sans text-slate-500">
                    Grounded with {patientRecords.length} whitelisted vault reports. The AI assistant helps cross-reference diagnostic logs.
                  </p>
                </div>

                <div className="space-y-2">
  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
    Suggested Queries
  </span>

  {[
    "Summarize patient history",
    "Medicine interaction warning",
    "Suggest follow-up tests",
    "Patient-friendly explanation"
  ].map((q, idx) => (
    <button
      key={idx}
      onClick={() => askAI(q)}
      className="w-full p-2.5 rounded-xl border border-slate-150 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-850 text-left font-semibold text-[10px] text-slate-600 dark:text-slate-350 flex items-center justify-between transition-colors"
    >
      <span>{q}</span>
      <ChevronRight className="h-4 w-4 text-primary-500" />
    </button>
  ))}

  {aiLoading && (
    <div className="p-3 rounded-xl bg-slate-100 text-xs">
      Thinking...
    </div>
  )}

  {aiResponse && (
    <div className="p-4 rounded-xl bg-primary-50 border mt-4">
      <h4 className="font-bold mb-2">
        AI Response
      </h4>

      <p className="text-sm whitespace-pre-wrap">
        {aiResponse}
      </p>
    </div>
  )}
</div>

                {/* Disclaimer */}
                <div className="p-3 bg-amber-500/5 border border-amber-250/20 rounded-2xl text-[10px] text-amber-700 dark:text-amber-400 leading-relaxed font-sans">
                  <strong>Clinical Notice:</strong> MedNexus AI does not diagnose. Grounded suggestions serve solely as educational support for qualified medical practitioners.
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
