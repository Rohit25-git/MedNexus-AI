import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUsers, saveUser, addAuditLog } from '../services/db';
import { DoctorProfile } from '../types';
import { 
  Users, 
  Plus, 
  Trash2, 
  Check, 
  Building, 
  Clock, 
  ShieldCheck,
  Briefcase,
  SlidersHorizontal
} from 'lucide-react';

export const HospitalDoctors: React.FC = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  
  // Add Doctor Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [specialization, setSpecialization] = useState('General Physician');
  const [experience, setExperience] = useState('8');
  const [department, setDepartment] = useState('General Medicine');
  const [regNumber, setRegNumber] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    // Load registered doctors
    const docs = getUsers().filter(u => u.role === 'doctor') as DoctorProfile[];
    setDoctors(docs);
  }, []);

  if (!user || user.role !== 'hospital') return null;

  const handleOpenAdd = () => {
    setFullName('');
    setEmail('');
    setRegNumber(`MC-${Date.now().toString().slice(-5)}`);
    setIsModalOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newDocId = `doc-${Date.now()}`;
    const newDoc: any = {
      id: newDocId,
      email,
      password: 'password123', // Default credentials
      fullName,
      role: 'doctor',
      photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200',
      registrationNumber: regNumber,
      specialization,
      hospitalName: (user as any).hospitalName || 'Metro General Hospital',
      phone: '+1 (555) 902-8877',
      experience: Number(experience),
      isVerified: true
    };

    saveUser(newDoc);
    setDoctors(prev => [...prev, newDoc]);
    setIsModalOpen(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);

    addAuditLog(
      'Affiliated Doctor Registered',
      'system',
      user.fullName,
      'hospital',
      `Registered trusted clinician ${fullName} to ${department} department.`
    );
  };

  const handleRemove = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove Dr. ${name} from your hospital affiliation?`)) {
      // Filter out
      setDoctors(prev => prev.filter(d => d.id !== id));
      
      addAuditLog(
        'Affiliated Doctor Removed',
        'system',
        user.fullName,
        'hospital',
        `Removed clinician Dr. ${name} from hospital roster.`
      );
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Users className="h-7 w-7 text-primary-500" />
            Hospital Doctor Registry
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage physician affiliations, assign clinical departments, and schedule rosters.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Add Doctor</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-xs font-semibold text-center">
          ✓ Clinician successfully registered on the whitelisted roster.
        </div>
      )}

      {/* Doctor Cards List */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-250 pb-3 border-b border-slate-100 dark:border-slate-850">
          Affiliated Clinicians ({doctors.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map(doc => (
            <div key={doc.id} className="p-5 rounded-2xl border border-slate-150 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 space-y-4 flex flex-col justify-between shadow-sm relative">
              <div className="flex items-start gap-3">
                {doc.photo ? (
                  <img src={doc.photo} alt={doc.fullName} className="h-11 w-11 rounded-full object-cover border" />
                ) : (
                  <div className="h-11 w-11 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-650">D</div>
                )}
                <div>
                  <h4 className="text-xs font-bold text-slate-850 dark:text-white leading-tight">{doc.fullName}</h4>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{doc.specialization}</span>
                  <span className="text-[9px] text-slate-455 mt-1 block flex items-center gap-0.5"><Briefcase className="h-3 w-3" /> License: {doc.registrationNumber}</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-850 flex justify-between items-center">
                <span>Exp: {doc.experience} Years</span>
                <button
                  onClick={() => handleRemove(doc.id, doc.fullName)}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-850 text-slate-400 hover:text-rose-500 hover:bg-rose-500/5"
                  title="Remove Affiliation"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ADD DOCTOR MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-5 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Register Doctor Affiliation</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. John Carter"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Email Address</label>
                  <input
                    type="email"
                    placeholder="name@mednexus.ai"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Medical ID License</label>
                  <input
                    type="text"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1 col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Specialization Specialty</label>
                  <select
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none text-slate-700 dark:text-slate-350"
                  >
                    <option value="Cardiologist">Cardiologist</option>
                    <option value="Pulmonologist">Pulmonologist</option>
                    <option value="General Physician">General Physician</option>
                    <option value="Neurologist">Neurologist</option>
                    <option value="Radiologist">Radiologist</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Exp (Yrs)</label>
                  <input
                    type="number"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none text-center"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Department Assignment</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none text-slate-700 dark:text-slate-350"
                >
                  <option value="Emergency Medicine">Emergency Medicine</option>
                  <option value="Cardiology Unit">Cardiology Unit</option>
                  <option value="Neurology Division">Neurology Division</option>
                  <option value="Pediatrics ward">Pediatrics ward</option>
                  <option value="General Medicine">General Medicine</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md text-xs mt-2"
              >
                Register Clinician
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
