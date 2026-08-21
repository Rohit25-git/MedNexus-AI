import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { addAuditLog } from '../services/db';
import { 
  Calendar, 
  Clock, 
  Video, 
  MapPin, 
  Check, 
  X, 
  RotateCcw,
  SlidersHorizontal,
  ChevronRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface Appointment {
  id: string;
  patientName: string;
  reason: string;
  date: string;
  time: string;
  type: 'Video Consultation' | 'In-Person Visit';
  status: 'Scheduled' | 'Completed' | 'Pending Approval' | 'Cancelled';
}

export const DoctorAppointments: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'pending' | 'scheduled' | 'history'>('pending');

  useEffect(() => {
    // Seed doctor appointments
    setAppointments([
      { 
        id: 'app-d1', 
        patientName: 'Rohit Jenkins', 
        reason: 'Chronic chest tightness / spirometry check', 
        date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
        time: '10:00 AM', 
        type: 'Video Consultation', 
        status: 'Pending Approval' 
      },
      { 
        id: 'app-d2', 
        patientName: 'Sarah Jenkins', 
        reason: 'Routine ECG cardiac check', 
        date: new Date(Date.now() + 172800000).toISOString().split('T')[0], 
        time: '02:30 PM', 
        type: 'Video Consultation', 
        status: 'Scheduled' 
      },
      { 
        id: 'app-d3', 
        patientName: 'Robert Jenkins', 
        reason: 'Hypertension consultation', 
        date: '2026-07-08', 
        time: '11:30 AM', 
        type: 'In-Person Visit', 
        status: 'Completed' 
      }
    ]);
  }, []);

  if (!user || user.role !== 'doctor') return null;

  const handleAccept = (id: string) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Scheduled' } : a));
    
    const target = appointments.find(a => a.id === id);
    if (target) {
      addAuditLog(
        'Confirm Appointment Slot',
        'consent',
        user.fullName,
        'doctor',
        `Confirmed appointment scheduling for patient ${target.patientName}.`
      );
    }
  };

  const handleReject = (id: string) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Cancelled' } : a));
    
    const target = appointments.find(a => a.id === id);
    if (target) {
      addAuditLog(
        'Reject Appointment Slot',
        'consent',
        user.fullName,
        'doctor',
        `Rejected appointment scheduling request from patient ${target.patientName}.`
      );
    }
  };

  const filteredAppointments = appointments.filter(a => {
    if (activeSubTab === 'pending') return a.status === 'Pending Approval';
    if (activeSubTab === 'scheduled') return a.status === 'Scheduled';
    return a.status === 'Completed' || a.status === 'Cancelled';
  });

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <Calendar className="h-7 w-7 text-primary-500" />
          Clinical Consultation Calendar
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review scheduled sessions, authorize pending patient bookings, and launch telehealth video links.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-1.5">
        {[
          { id: 'pending', label: 'Pending Authorisations' },
          { id: 'scheduled', label: 'Confirmed Calendar' },
          { id: 'history', label: 'Completed / Historical' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveSubTab(t.id as any)}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${
              activeSubTab === t.id
                ? 'border-primary-500 text-primary-600 dark:text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Appointment List */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
        <div className="space-y-4">
          {filteredAppointments.length === 0 ? (
            <p className="text-center py-10 text-slate-400 text-xs">No clinical appointments listed in this section.</p>
          ) : (
            filteredAppointments.map(app => {
              const isVideo = app.type === 'Video Consultation';
              const isPending = app.status === 'Pending Approval';
              const isScheduled = app.status === 'Scheduled';

              return (
                <div 
                  key={app.id} 
                  className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs"
                >
                  <div className="flex gap-3.5 items-start">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isVideo ? 'bg-blue-500/10 text-blue-500' : 'bg-amber-500/10 text-amber-500'
                    }`}>
                      {isVideo ? <Video className="h-5 w-5" /> : <MapPin className="h-5 w-5" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-850 dark:text-white leading-tight">{app.patientName}</h4>
                      <span className="text-[10px] text-slate-450 block mt-0.5">Symptom check: {app.reason}</span>
                      
                      <div className="flex items-center gap-2 mt-1.5 text-[9px] text-slate-450 font-semibold">
                        <span className="flex items-center gap-0.5"><Calendar className="h-3.5 w-3.5" /> {app.date}</span>
                        <span>&bull;</span>
                        <span className="flex items-center gap-0.5"><Clock className="h-3.5 w-3.5" /> {app.time}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    {/* Controls */}
                    {isPending ? (
                      <>
                        <button
                          onClick={() => handleAccept(app.id)}
                          className="px-3.5 py-1.5 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-bold flex items-center gap-0.5 shadow-sm"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Accept Request</span>
                        </button>
                        <button
                          onClick={() => handleReject(app.id)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-500 hover:bg-rose-500/5"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : isScheduled ? (
                      <>
                        {isVideo && (
                          <button
                            onClick={() => alert(`Launching Telehealth WebRTC room: RoomId: telehealth-room-${app.id}`)}
                            className="px-3.5 py-1.5 bg-primary-650 hover:bg-primary-555 text-white font-bold rounded-lg flex items-center gap-1 shadow-sm"
                          >
                            <Video className="h-3.5 w-3.5" />
                            <span>Start Video Call</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleReject(app.id)}
                          className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-lg text-slate-655 dark:text-slate-350 font-bold flex items-center gap-0.5"
                        >
                          <X className="h-3.5 w-3.5 text-rose-500" />
                          <span>Cancel Slot</span>
                        </button>
                      </>
                    ) : (
                      <span className="text-slate-450 uppercase font-semibold">{app.status}</span>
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
