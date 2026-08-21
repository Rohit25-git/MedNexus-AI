import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, User, ShieldAlert, Award, Building, Sparkles } from 'lucide-react';

type RegisterRole = 'patient' | 'doctor' | 'hospital';

export const Register: React.FC = () => {
  const { registerPatient, registerDoctor, registerHospital } = useAuth();
  const navigate = useNavigate();

  const [activeRole, setActiveRole] = useState<RegisterRole>('patient');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Common credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  // Patient Fields
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [address, setAddress] = useState('');
  const [iceName, setIceName] = useState('');
  const [iceRelation, setIceRelation] = useState('');
  const [icePhone, setIcePhone] = useState('');
  const [insured, setInsured] = useState<'insured' | 'uninsured'>('uninsured');
  const [insProvider, setInsProvider] = useState('');
  const [insPolicy, setInsPolicy] = useState('');

  // Doctor Fields
  const [regNo, setRegNo] = useState('');
  const [spec, setSpec] = useState('General Physician');
  const [hospName, setHospName] = useState('');
  const [exp, setExp] = useState(5);

  // Hospital Fields
  const [hospitalName, setHospitalName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [hospAddress, setHospAddress] = useState('');
  const [adminName, setAdminName] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (!email || !password || !fullName || !phone) {
      setError('Please fill in all primary profile credentials.');
      setLoading(false);
      return;
    }

    try {
      let success = false;
      if (activeRole === 'patient') {
        success = await registerPatient({
  email,
  password,      // <-- ADD THIS
  fullName,
  phone,
  dob,
  gender,
  bloodGroup,
  address,
  emergencyContact: {
    name: iceName || 'Sarah Rivera',
    relationship: iceRelation || 'Sister',
    phone: icePhone || '+1 555-0244'
  },
  medicalConditions: [],
  insuranceStatus: insured,
  insuranceProvider: insProvider,
  insurancePolicyNo: insPolicy
});
      } else if (activeRole === 'doctor') {
        if (!regNo || !hospName) {
          setError('Please input your Medical Registration details.');
          setLoading(false);
          return;
        }
        success = await registerDoctor({
  email,
  password,      
  fullName,
  phone,
  registrationNumber: regNo,
  specialization: spec,
  hospitalName: hospName,
  experience: Number(exp)
});
      } else if (activeRole === 'hospital') {
        if (!hospitalName || !licenseNo) {
          setError('Hospital licensing and hospital name are required.');
          setLoading(false);
          return;
        }
        success = await registerHospital({
  email,
  password,      // <-- ADD THIS
  fullName: adminName || fullName,
  phone,
  hospitalName,
  licenseNumber: licenseNo,
  address: hospAddress,
  adminName: adminName || fullName
});
      }

      if (success) {
        setSuccessMsg('Account registered successfully! Redirecting to login page...');
        setTimeout(() => {
          navigate('/login');
        }, 2500);
      } else {
        setError('Registration failed. Email address may be registered.');
      }
    } catch (err: any) {
      setError('An error occurred during account creation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
          Create Health Identity
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          MedNexus AI empowers you to own your healthcare profile securely.
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-3 gap-2.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl mb-6">
        {(['patient', 'doctor', 'hospital'] as RegisterRole[]).map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => {
              setActiveRole(role);
              setError('');
            }}
            className={`py-3 text-xs font-semibold rounded-xl capitalize transition-all flex items-center justify-center gap-1.5 ${
              activeRole === role
                ? 'bg-white dark:bg-darkCard text-primary-600 dark:text-cyan-400 shadow-md shadow-slate-200/50 dark:shadow-none'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            {role === 'patient' && <User className="h-3.5 w-3.5" />}
            {role === 'doctor' && <Award className="h-3.5 w-3.5" />}
            {role === 'hospital' && <Building className="h-3.5 w-3.5" />}
            {role}
          </button>
        ))}
      </div>

      {/* Message alerts */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-950/50 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-300 font-medium">{error}</p>
        </div>
      )}

      {successMsg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100/50 dark:border-emerald-950/50 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">{successMsg}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleRegister} className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
        
        {/* Core Profile Fields */}
        <div className="space-y-3.5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Account Credentials</span>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-455">Full Name</label>
              <input
                type="text"
                placeholder="Alex Rivera"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard focus:border-primary-500 outline-none text-sm transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-455">Phone Number</label>
              <input
                type="tel"
                placeholder="+1 555-0100"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard focus:border-primary-500 outline-none text-sm transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-455">Email Address</label>
              <input
                type="email"
                placeholder="name@company.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard focus:border-primary-500 outline-none text-sm transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-455">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard focus:border-primary-500 outline-none text-sm transition-all"
              />
            </div>
          </div>
        </div>

        {/* Patient Specific Fields */}
        {activeRole === 'patient' && (
          <div className="space-y-3.5 pt-4 border-t border-slate-100 dark:border-slate-850">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Health Demographics</span>
            
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Date of Birth</label>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Gender</label>
                <select 
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Blood Group</label>
                <select 
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                >
                  <option>A+</option>
                  <option>A-</option>
                  <option>B+</option>
                  <option>B-</option>
                  <option>O+</option>
                  <option>O-</option>
                  <option>AB+</option>
                  <option>AB-</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500">Residential Address</label>
              <input
                type="text"
                placeholder="Street address, City, ZIP"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
              />
            </div>

            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block pt-2">Emergency (ICE) Contact</span>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1 space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Name</label>
                <input
                  type="text"
                  placeholder="Sarah Rivera"
                  value={iceName}
                  onChange={(e) => setIceName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>
              <div className="col-span-1 space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Relationship</label>
                <input
                  type="text"
                  placeholder="Sister"
                  value={iceRelation}
                  onChange={(e) => setIceRelation(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>
              <div className="col-span-1 space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">ICE Phone</label>
                <input
                  type="tel"
                  placeholder="+1 555-0244"
                  value={icePhone}
                  onChange={(e) => setIcePhone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>
            </div>

            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block pt-2">Insurance Details</span>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Coverage</label>
                <select 
                  value={insured}
                  onChange={(e) => setInsured(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                >
                  <option value="uninsured">Uninsured</option>
                  <option value="insured">Insured</option>
                </select>
              </div>
              {insured === 'insured' && (
                <>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-500">Provider</label>
                    <input
                      type="text"
                      placeholder="BlueCross"
                      value={insProvider}
                      onChange={(e) => setInsProvider(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-500">Policy Number</label>
                    <input
                      type="text"
                      placeholder="BCX-9981"
                      value={insPolicy}
                      onChange={(e) => setInsPolicy(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Doctor Specific Fields */}
        {activeRole === 'doctor' && (
          <div className="space-y-3.5 pt-4 border-t border-slate-100 dark:border-slate-850">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Clinical Qualifications</span>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Medical Registration Number</label>
                <input
                  type="text"
                  placeholder="MED-774921"
                  required
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Specialization</label>
                <select
                  value={spec}
                  onChange={(e) => setSpec(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                >
                  <option>Cardiologist</option>
                  <option>Pulmonologist</option>
                  <option>General Physician</option>
                  <option>Neurologist</option>
                  <option>Pediatrician</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div className="col-span-3 space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Affiliated Hospital</label>
                <input
                  type="text"
                  placeholder="Metro General Hospital"
                  required
                  value={hospName}
                  onChange={(e) => setHospName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>
              <div className="col-span-1 space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Experience (yrs)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={exp}
                  onChange={(e) => setExp(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm text-center"
                />
              </div>
            </div>
          </div>
        )}

        {/* Hospital Specific Fields */}
        {activeRole === 'hospital' && (
          <div className="space-y-3.5 pt-4 border-t border-slate-100 dark:border-slate-850">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Hospital Organization Info</span>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Hospital Legal Name</label>
                <input
                  type="text"
                  placeholder="Metro General Hospital"
                  required
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Hospital License Number</label>
                <input
                  type="text"
                  placeholder="HOSP-LC-88291"
                  required
                  value={licenseNo}
                  onChange={(e) => setLicenseNo(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Administrator Name</label>
                <input
                  type="text"
                  placeholder="Robert Vance"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Facility Location</label>
                <input
                  type="text"
                  placeholder="452 Parkway, Seattle, WA"
                  required
                  value={hospAddress}
                  onChange={(e) => setHospAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl font-medium text-white bg-primary-600 hover:bg-primary-500 shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-6"
        >
          {loading ? 'Creating secure profile...' : 'Register Identity Ledger'}
        </button>
      </form>

      {/* Redirection */}
      <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have a ledger?{' '}
        <Link to="/login" className="font-semibold text-primary-500 hover:underline">
          Sign in here
        </Link>
      </div>
    </div>
  );
};
