import React, { useState } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import { saveRecord, addAuditLog, getRecords } from '../services/db';
import { 
  FileText, 
  Eye, 
  Award, 
  FileSignature, 
  Activity,
  CheckCircle,
  Database,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { MedicalRecord } from '../types';

export const DoctorRecords: React.FC = () => {
  const { user } = useAuth();
  const { records, connections } = useMedicalRecords();
  
  // Selected record detail view
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  // Prescription Form States
  const [medication, setMedication] = useState('');
  const [dosage, setDosage] = useState('');
  const [instructions, setInstructions] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  
  const [prescriptionSuccess, setPrescriptionSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!user || user.role !== 'doctor') return null;

  const handlePrescriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medication || !dosage || !instructions) return;

    setLoading(true);

    const activePatId = 'pat-001'; // Default sandbox patient ID
    const newRecordId = `rec-${Date.now()}`;
    const dateStr = new Date().toISOString().split('T')[0];

    const newPrescription: MedicalRecord = {
      id: newRecordId,
      patientId: activePatId,
      title: `E-Prescription: ${medication}`,
      category: 'prescription',
      date: dateStr,
      fileName: `prescription_${medication.toLowerCase().replace(/\s+/g, '_')}_refill.pdf`,
      fileSize: '180 KB',
      status: 'organized',
      doctorAccess: [user.id],
      aiInsights: {
        summary: `Electronic prescription for ${medication} (${dosage}) authorized by ${user.fullName}. Instructions: ${instructions}.`,
        keyFindings: [
          `Prescribed Med: ${medication}`,
          `Dosage/Quantity: ${dosage}`,
          `Usage Instructions: ${instructions}`
        ],
        recommendations: [
          `Clinical Note: ${clinicalNotes || 'Maintain daily vital tracking.'}`,
          `Refill signed off electronically by ${user.fullName} (${(user as any).specialization})`,
          'Contact pharmacy network for instant fulfillment'
        ],
        riskLevel: 'low'
      }
    };

    saveRecord(newPrescription);
    
    addAuditLog(
      'Issue Prescription',
      'medical_record',
      user.fullName,
      'doctor',
      `Issued prescription refill for "${medication}" (Patient ID: ${activePatId}).`
    );

    setTimeout(() => {
      setPrescriptionSuccess(true);
      setMedication('');
      setDosage('');
      setInstructions('');
      setClinicalNotes('');
      setLoading(false);
      
      // Reset success indicator
      setTimeout(() => setPrescriptionSuccess(false), 3000);
    }, 1500);
  };

  const selectedRecord = records.find(r => r.id === selectedRecordId);
  const activeConns = connections.filter(c => c.status === 'active');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <FileText className="h-7 w-7 text-primary-500" />
          Patient Medical Ledgers
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review diagnostic records shared by authorized patients, or write electronic prescriptions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Patient Vault list (Left Column) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-250 pb-4 border-b border-slate-100 dark:border-slate-850">
              Shared Patient Records ({records.length})
            </h3>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/40">
              {records.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No medical records currently visible. Connect with a patient or request consent override.
                </div>
              ) : (
                records.map(rec => {
                  const isSelected = selectedRecordId === rec.id;
                  return (
                    <div key={rec.id} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                      <div>
                        <h4 className="text-xs font-bold text-slate-850 dark:text-white">{rec.title}</h4>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Patient ID: {rec.patientId} &bull; Date: {rec.date} &bull; {rec.fileSize}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-50 dark:bg-slate-900 border border-slate-250/20 capitalize text-slate-500 mt-1.5 inline-block">{rec.category}</span>
                      </div>

                      <button
                        onClick={() => setSelectedRecordId(isSelected ? null : rec.id)}
                        className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-xs font-semibold text-slate-650 dark:text-slate-350 flex items-center gap-1 transition-colors"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{isSelected ? 'Close' : 'Inspect'}</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Record Detail Inspector Panel */}
          {selectedRecord && selectedRecord.aiInsights && (
            <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm space-y-4 animate-float-short">
              <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Database className="h-4.5 w-4.5 text-primary-500" />
                  AI Clinical Analysis Report
                </h4>
                <button onClick={() => setSelectedRecordId(null)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
              </div>

              <div className="space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-350">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-0.5">Narrative Extract</span>
                  <p>{selectedRecord.aiInsights.summary}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">Key Diagnostic Markers</span>
                    <ul className="list-disc list-inside space-y-1">
                      {selectedRecord.aiInsights.keyFindings.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">Suggested Follow-Ups</span>
                    <ul className="list-disc list-inside space-y-1">
                      {selectedRecord.aiInsights.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Prescription Refill Panel (Right Column) */}
        <div className="lg:col-span-5 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <div className="flex items-start gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-primary-50 dark:bg-primary-950/20 text-primary-650 dark:text-cyan-400 flex items-center justify-center flex-shrink-0">
              <FileSignature className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Prescription Refill</h3>
              <p className="text-xs text-slate-450 mt-0.5">Issue signed prescription refill directly to the patient's record vault.</p>
            </div>
          </div>

          {activeConns.length === 0 ? (
            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-850 text-center text-xs text-slate-400 leading-relaxed">
              No patients hold active credentials with your clinic. Access must be granted to write prescriptions.
            </div>
          ) : (
            <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Select Patient</label>
                <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm text-slate-700 dark:text-slate-350">
                  <option value="pat-001">Alex Rivera (Patient ID: pat-001)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Medication Name</label>
                  <input
                    type="text"
                    placeholder="Albuterol Inhaler"
                    value={medication}
                    onChange={(e) => setMedication(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Dosage / Quantity</label>
                  <input
                    type="text"
                    placeholder="90 mcg / 1 pack"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Usage Instructions</label>
                <input
                  type="text"
                  placeholder="Inhale 2 puffs every 4 to 6 hours as needed."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Clinical Notes (Optional)</label>
                <textarea
                  placeholder="Patient reports respiratory tightening during exercise. Advised daily vital logging."
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-semibold text-white bg-primary-600 hover:bg-primary-500 shadow-md flex items-center justify-center gap-1.5 transition-all text-sm"
              >
                <span>{loading ? 'Transmitting signature...' : 'Authorize & Sign Prescription'}</span>
              </button>

              {prescriptionSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250/30 text-emerald-600 dark:text-emerald-450 text-xs text-center font-semibold">
                  ✓ Prescription signed and synced to patient ledger.
                </div>
              )}
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
