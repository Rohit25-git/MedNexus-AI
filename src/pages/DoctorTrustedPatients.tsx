import React, { useState, useEffect } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import { getConnections, getUsers } from '../services/db';
import { UserProfile, PatientProfile } from '../types';
import { 
  Users, 
  Trash2, 
  Edit2, 
  ArrowRight, 
  Heart, 
  AlertTriangle,
  UserCheck,
  Building,
  CheckCircle,
  Eye
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DoctorTrustedPatients: React.FC = () => {
  const { user } = useAuth();
  const { connections, revokeConsent } = useMedicalRecords();
  const navigate = useNavigate();
  const [trustedList, setTrustedList] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      // Find all connections that link patients to this doctor
      // In our mock DB, connections list doctor -> patient links. 
      // Let's filter connections for this doctor and retrieve corresponding patient profiles.
      const patientUsers = getUsers().filter(u => u.role === 'patient') as PatientProfile[];
      const activeConns = getConnections().filter(c => c.doctorId === user.id && c.status === 'active');
      
      const mapped = activeConns.map(conn => {
        // Find matching patient in db
        // In dummy data, default patient matches 'pat-001'
        const matchPat = patientUsers.find(p => p.fullName === conn.doctorName) || patientUsers[0]; // fallback
        return {
          ...conn,
          patientId: matchPat?.id || 'pat-001',
          patientName: conn.doctorName === user.fullName ? 'Rohit Jenkins' : conn.doctorName, // fix dummy mapping name mismatch
          photo: matchPat?.photo,
          healthScore: 84,
          lastVisit: '2026-07-05',
          alert: matchPat?.medicalConditions?.length > 0 ? `${matchPat.medicalConditions[0]} Warning` : 'Vitals normal'
        };
      });
      setTrustedList(mapped);
    }
  }, [user, connections]);

  if (!user || user.role !== 'doctor') return null;

  const handleDisconnect = (patientId: string) => {
    if (window.confirm("Are you sure you want to revoke this patient's cryptographic connection?")) {
      revokeConsent(patientId);
      // Simple reload to refresh mock lists
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <UserCheck className="h-7 w-7 text-primary-500" />
          My Trusted Patients Circle
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review all patient profiles that have granted whitelisted consent access to your credentials.
        </p>
      </div>

      {/* Grid of trusted patient cards */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-250 pb-3 border-b border-slate-100 dark:border-slate-850">
          Linked Patient Vaults ({trustedList.length})
        </h3>

        {trustedList.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            No patient connections established. Patients can share records with you by scanning your Doctor QR code.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {trustedList.map((conn, idx) => {
              const isAlert = conn.alert.includes('Warning') || conn.alert.includes('Asthma');
              return (
                <div key={idx} className="p-5 rounded-2xl border border-slate-150 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 space-y-4 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {conn.photo ? (
                        <img src={conn.photo} alt={conn.patientName} className="h-11 w-11 rounded-full object-cover border border-slate-200" />
                      ) : (
                        <div className="h-11 w-11 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-650">P</div>
                      )}
                      <div>
                        <h4 className="text-xs font-bold text-slate-850 dark:text-white leading-snug">{conn.patientName}</h4>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Patient ID: {conn.patientId}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[9px] font-bold text-slate-400 block uppercase">Health Score</span>
                      <span className="text-sm font-bold text-emerald-500">{conn.healthScore}/100</span>
                    </div>
                  </div>

                  {/* Vitals/Alert status */}
                  <div className={`p-3 rounded-xl border text-[10px] flex items-center gap-1.5 ${
                    isAlert 
                      ? 'bg-rose-500/5 border-rose-500/10 text-rose-600 dark:text-rose-455' 
                      : 'bg-emerald-55/5 border-emerald-250/15 text-emerald-650 dark:text-emerald-450'
                  }`}>
                    {isAlert ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                    <span>Status: {conn.alert}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-between items-center text-[10px] text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-850">
                    <span>Last visit: {conn.lastVisit}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate('/dashboard/doctor/patients', { state: { patientId: conn.patientId } })}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1"
                        title="View Full Profile"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect</span>
                      </button>
                      <button
                        onClick={() => handleDisconnect(conn.patientId)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-500 hover:bg-rose-500/5"
                        title="Revoke connection key"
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
    </div>
  );
};
