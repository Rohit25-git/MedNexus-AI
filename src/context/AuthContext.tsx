import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { getUserByEmail, saveUser, addAuditLog, initializeDB } from '../services/db';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string) => Promise<{ success: boolean; requiresOtp?: boolean; error?: string }>;
  verifyOtp: (email: string, otp: string) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  registerPatient: (profile: any) => Promise<boolean>;
  registerDoctor: (profile: any) => Promise<boolean>;
  registerHospital: (profile: any) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profile: UserProfile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    initializeDB();
    const storedUser = localStorage.getItem('mednexus_current_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string): Promise<{ success: boolean; requiresOtp?: boolean; error?: string }> => {
    const profile = getUserByEmail(email);
    if (!profile) {
      return { success: false, error: 'Invalid email address. No user found.' };
    }
    // Simulate requiring OTP for all logins to demonstrate the flow
    return { success: true, requiresOtp: true };
  };

  const verifyOtp = async (email: string, otp: string): Promise<{ success: boolean; user?: UserProfile; error?: string }> => {
    if (otp !== '123456' && otp !== '000000') {
      return { success: false, error: 'Invalid OTP code. Try "123456" for testing.' };
    }

    const profile = getUserByEmail(email);
    if (!profile) {
      return { success: false, error: 'User profile not found.' };
    }

    setUser(profile);
    localStorage.setItem('mednexus_current_user', JSON.stringify(profile));
    
    addAuditLog(
      'User Authentication',
      'auth',
      profile.fullName,
      profile.role,
      `User logged in successfully via mock OTP verification.`
    );

    return { success: true, user: profile };
  };

  const registerPatient = async (profileData: any): Promise<boolean> => {
    const newId = `pat-${Date.now()}`;
    const newPatient: UserProfile = {
  ...profileData,
  id: newId,
  role: "patient",
  password: profileData.password,      // ADD THIS
  photo:
    profileData.photo ||
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200",
};
    saveUser(newPatient);
    addAuditLog(
      'User Registration',
      'auth',
      newPatient.fullName,
      'patient',
      `Registered a new patient account.`
    );
    return true;
  };

  const registerDoctor = async (profileData: any): Promise<boolean> => {
    const newId = `doc-${Date.now()}`;
   const newDoctor: UserProfile = {
  ...profileData,
  id: newId,
  role: "doctor",
  password: profileData.password,      // ADD THIS
  isVerified: false,
  photo:
    profileData.photo ||
    "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200",
};

    saveUser(newDoctor);
    addAuditLog(
      'Doctor Registration',
      'auth',
      newDoctor.fullName,
      'doctor',
      `Registered a new doctor account (Pending verification).`
    );
    return true;
  };

  const registerHospital = async (profileData: any): Promise<boolean> => {
    const newId = `hosp-${Date.now()}`;
    const newHospital: UserProfile = {
  ...profileData,
  id: newId,
  role: "hospital",
  password: profileData.password,      // ADD THIS
  isVerified: false,
  fullName: profileData.hospitalName,
};
    saveUser(newHospital);
    addAuditLog(
      'Hospital Registration',
      'auth',
      newHospital.fullName,
      'hospital',
      `Registered a new hospital administrator account (Pending verification).`
    );
    return true;
  };

  const logout = () => {
    if (user) {
      addAuditLog(
        'User Logout',
        'auth',
        user.fullName,
        user.role,
        `User logged out of session.`
      );
    }
    setUser(null);
    localStorage.removeItem('mednexus_current_user');
  };

  const updateProfile = (updatedProfile: UserProfile) => {
    setUser(updatedProfile);
    localStorage.setItem('mednexus_current_user', JSON.stringify(updatedProfile));
    saveUser(updatedProfile);
    addAuditLog(
      'Profile Update',
      'system',
      updatedProfile.fullName,
      updatedProfile.role,
      `User updated their profile information.`
    );
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      verifyOtp,
      registerPatient,
      registerDoctor,
      registerHospital,
      logout,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
