import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { addAuditLog } from '../services/db';
import { 
  Calendar, 
  Clock, 
  Video, 
  MapPin, 
  Plus, 
  CheckCircle, 
  AlertCircle, 
  ExternalLink,
  Trash2,
  SlidersHorizontal,
  Bot
} from 'lucide-react';

interface Appointment {
  id: string;
  doctorName: string;
  specialization: string;
  hospitalName: string;
  date: string;
  time: string;
  type: 'Video Consultation' | 'In-Person Visit' | 'AI Health Pre-Check';
  status: 'Scheduled' | 'Completed' | 'Pending Approval';
  link?: string;
}

export const Appointments: React.FC = () => {
  const { user } = useAuth();
  const { connections } = useMedicalRecords();
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  // Booking states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [date, setDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]); // Tomorrow
  const [time, setTime] = useState('10:00 AM');
  const [consultationType, setConsultationType] = useState<'Video Consultation' | 'In-Person Visit'>('Video Consultation');
  const [reason, setReason] = useState('');
  const [bookSuccess, setBookSuccess] = useState(false);

  useEffect(() => {
    // Seed default mock appointments
    setAppointments([
      { 
        id: 'app-1', 
        doctorName: 'Dr. Evelyn Harper', 
        specialization: 'Cardiologist', 
        hospitalName: 'Metro General Hospital', 
        date: new Date(Date.now() + 172800000).toISOString().split('T')[0], // 2 days later
        time: '02:30 PM', 
        type: 'Video Consultation', 
        status: 'Scheduled', 
        link: 'https://telehealth.mednexus.ai/room/harper-cardio-99' 
      },
      { 
        id: 'app-2', 
        doctorName: 'Dr. Marcus Vance', 
        specialization: 'Pulmonologist', 
        hospitalName: 'Mercy Medical Center', 
        date: '2026-07-05', 
        time: '11:00 AM', 
        type: 'In-Person Visit', 
        status: 'Completed' 
      }
    ]);
  }, []);

  if (!user || user.role !== 'patient') return null;

  const handleOpenAdd = () => {
    if (connections.length > 0) {
      setSelectedDoctorId(connections[0].doctorId);
    }
    setReason('');
    setIsModalOpen(true);
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Find selected doctor details
    const doctorObj = connections.find(c => c.doctorId === selectedDoctorId) || {
      doctorName: 'Dr. Sarah Chen',
      specialization: 'General Physician',
      hospitalName: 'City Health Clinic'
    };

    const newApp: Appointment = {
      id: `app-${Date.now()}`,
      doctorName: doctorObj.doctorName,
      specialization: doctorObj.specialization,
      hospitalName: doctorObj.hospitalName,
      date,
      time,
      type: consultationType,
      status: 'Pending Approval',
      link: consultationType === 'Video Consultation' ? 'https://telehealth.mednexus.ai/room/virtual-ref-' + Date.now().toString().slice(-4) : undefined
    };

    setAppointments(prev => [newApp, ...prev]);
    setIsModalOpen(false);
    setBookSuccess(true);
    setTimeout(() => setBookSuccess(false), 3000);

    addAuditLog(
      'Book Appointment',
      'consent',
      user.fullName,
      'patient',
      `Booked ${consultationType} with ${doctorObj.doctorName} for ${date} at ${time}.`
    );
  };

  const handleCancel = (id: string) => {
    const target = appointments.find(a => a.id === id);
    if (target) {
      addAuditLog(
        'Cancel Appointment',
        'consent',
        user.fullName,
        'patient',
        `Cancelled appointment with ${target.doctorName}.`
      );
    }
    setAppointments(prev => prev.filter(a => a.id !== id));
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Calendar className="h-7 w-7 text-primary-500" />
            My Consultations & Booking
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Book virtual telehealth sessions or secure in-person clinical consultations with your connected healthcare circle.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Book Consultation</span>
        </button>
      </div>

      {bookSuccess && (
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250/20 text-emerald-600 dark:text-emerald-450 text-xs font-semibold text-center">
          ✓ Booking request submitted. Pending doctor scheduling confirmation...
        </div>
      )}

      {/* Grid of consultations */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-850">
          Scheduled Consultations
        </h3>

        <div className="space-y-4">
          {appointments.length === 0 ? (
            <p className="text-center py-8 text-slate-400 text-xs">No upcoming appointments booked.</p>
          ) : (
            appointments.map(app => {
              const isVideo = app.type === 'Video Consultation';
              const isScheduled = app.status === 'Scheduled';
              const isPending = app.status === 'Pending Approval';
              const isCompleted = app.status === 'Completed';

              return (
                <div 
                  key={app.id} 
                  className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs"
                >
                  <div className="flex gap-3.5 items-start">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                      isVideo ? 'bg-blue-500/10 text-blue-500' : 'bg-amber-500/10 text-amber-500'
                    }`}>
                      {isVideo ? <Video className="h-5 w-5" /> : <MapPin className="h-5 w-5" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-850 dark:text-white leading-tight">{app.doctorName}</h4>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{app.specialization} &bull; {app.hospitalName}</span>
                      
                      <span className="text-[10px] text-slate-500 block mt-1 flex items-center gap-2">
                        <span className="flex items-center gap-0.5"><Calendar className="h-3.5 w-3.5" /> {app.date}</span>
                        <span>&bull;</span>
                        <span className="flex items-center gap-0.5"><Clock className="h-3.5 w-3.5" /> {app.time}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
                    {/* Status Badge */}
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                      isScheduled 
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-450' 
                        : isPending 
                          ? 'bg-amber-55/10 text-amber-600 dark:bg-amber-950/20 dark:text-amber-450 border border-amber-500/10'
                          : 'bg-slate-100 text-slate-450 dark:bg-slate-800'
                    }`}>
                      {app.status}
                    </span>

                    {/* Telehealth ref link */}
                    {isVideo && isScheduled && app.link && (
                      <a
                        href={app.link}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-white font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Video className="h-3.5 w-3.5" />
                        <span>Join Room</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}

                    {!isCompleted && (
                      <button
                        onClick={() => handleCancel(app.id)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-500 hover:bg-rose-500/5 transition-colors"
                        title="Cancel Appointment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Booking Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-5 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Book Clinical Consultation</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Select Trusted Specialist</label>
                <select
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-350"
                  required
                >
                  {connections.length === 0 ? (
                    <option value="">No doctors linked. Link a doctor key first.</option>
                  ) : (
                    connections.map(c => (
                      <option key={c.doctorId} value={c.doctorId}>{c.doctorName} ({c.specialization})</option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Preferred Time</label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none text-slate-700 dark:text-slate-350"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:30 PM">03:30 PM</option>
                    <option value="04:30 PM">04:30 PM</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Consultation Format</label>
                <select
                  value={consultationType}
                  onChange={(e) => setConsultationType(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none text-slate-700 dark:text-slate-350"
                >
                  <option value="Video Consultation">Video Call (Telehealth)</option>
                  <option value="In-Person Visit">In-Person Visit (Physical clinic)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Reason for Booking / Symptoms</label>
                <textarea
                  placeholder="Describe your current status, medication refills requested, or pain parameters."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={!selectedDoctorId}
                className="w-full py-3.5 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md text-xs mt-2 disabled:opacity-50"
              >
                <span>Request Booking Slots</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
