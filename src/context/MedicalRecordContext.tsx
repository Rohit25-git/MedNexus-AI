import React, { createContext, useContext, useState, useEffect } from 'react';
import { MedicalRecord, DoctorConnection, ConsentRequest, VitalRecord } from '../types';
import { getRecords, saveRecord, getConnections, saveConnection, getConsentRequests, saveConsentRequest, getVitals, saveVital, addAuditLog } from '../services/db';
import { useAuth } from './AuthContext';

interface MedicalRecordContextType {
  records: MedicalRecord[];
  connections: DoctorConnection[];
  consentRequests: ConsentRequest[];
  vitals: VitalRecord[];
  uploadRecord: (title: string, category: string, fileName: string, fileSize: string, hospitalName?: string, doctorName?: string, date?: string, notes?: string) => Promise<void>;
  grantConsent: (doctorId: string, permissions: DoctorConnection['permissions'], expiryHours: number) => void;
  revokeConsent: (doctorId: string) => void;
  respondToConsentRequest: (requestId: string, approve: boolean) => void;
  addVital: (heartRate: number, bpSys: number, bpDia: number, bloodSugar?: number, sleepHours?: number, steps?: number) => void;
  emergencyBypass: (patientId: string, hospitalName: string, doctorName: string) => void;
  createConsentRequest: (patientId: string, reason: string, permissions: ConsentRequest['requestedPermissions']) => void;
}

const MedicalRecordContext = createContext<MedicalRecordContextType | undefined>(undefined);

export const MedicalRecordProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [connections, setConnections] = useState<DoctorConnection[]>([]);
  const [consentRequests, setConsentRequests] = useState<ConsentRequest[]>([]);
  const [vitals, setVitals] = useState<VitalRecord[]>([]);

  useEffect(() => {
    if (user) {
      if (user.role === 'patient') {
        setRecords(getRecords().filter(r => r.patientId === user.id));
        setConnections(getConnections());
        setConsentRequests(getConsentRequests().filter(r => r.patientId === user.id));
        setVitals(getVitals(user.id));
      } else if (user.role === 'doctor') {
        // Find which patients have shared records with this doctor
        const activeConns = getConnections().filter(c => c.doctorId === user.id && c.status === 'active');
        setConnections(activeConns);
        
        // Allowed records: patient records where the doctor is listed in doctorAccess or has active consent
        const allRecs = getRecords();
        const allowedRecs = allRecs.filter(r => r.doctorAccess.includes(user.id));
        setRecords(allowedRecs);
        
        // Consent requests initiated by this doctor
        setConsentRequests(getConsentRequests().filter(r => r.doctorId === user.id));
      } else if (user.role === 'hospital') {
        // Hospital can see consent audits and ER records
        setRecords(getRecords());
        setConsentRequests(getConsentRequests());
      } else {
        // Admin sees all
        setRecords(getRecords());
        setConnections(getConnections());
        setConsentRequests(getConsentRequests());
      }
    } else {
      setRecords([]);
      setConnections([]);
      setConsentRequests([]);
      setVitals([]);
    }
  }, [user]);

  const reloadData = () => {
    if (!user) return;
    if (user.role === 'patient') {
      setRecords(getRecords().filter(r => r.patientId === user.id));
      setConnections(getConnections());
      setConsentRequests(getConsentRequests().filter(r => r.patientId === user.id));
      setVitals(getVitals(user.id));
    } else if (user.role === 'doctor') {
      const activeConns = getConnections().filter(c => c.doctorId === user.id && c.status === 'active');
      setConnections(activeConns);
      setRecords(getRecords().filter(r => r.doctorAccess.includes(user.id)));
      setConsentRequests(getConsentRequests().filter(r => r.doctorId === user.id));
    } else {
      setRecords(getRecords());
      setConnections(getConnections());
      setConsentRequests(getConsentRequests());
    }
  };

  const uploadRecord = async (
    title: string, 
    category: string, 
    fileName: string, 
    fileSize: string,
    hospitalName?: string,
    doctorName?: string,
    date?: string,
    notes?: string
  ) => {
    if (!user || user.role !== 'patient') return;

    const newRecordId = `rec-${Date.now()}`;
    const newRecord: MedicalRecord = {
      id: newRecordId,
      patientId: user.id,
      title,
      category,
      date: date || new Date().toISOString().split('T')[0],
      fileName: fileName,
      fileSize: fileSize,
      status: 'processing',
      doctorAccess: [],
      hospitalName,
      doctorName,
      notes
    };

    saveRecord(newRecord);
    reloadData();

    addAuditLog(
      'Upload Medical Record',
      'medical_record',
      user.fullName,
      'patient',
      `Uploaded file "${fileName}" (${fileSize}). AI analysis queue started.`
    );

    // Simulate PaddleOCR + Llama analysis processing
    setTimeout(() => {
      const recordsCopy = getRecords();
      const idx = recordsCopy.findIndex(r => r.id === newRecordId);
      if (idx >= 0) {
        // Generate simulated OCR extraction and AI summary
        const detectedSugar = (category === 'lab' || category === 'blood_test') && title.toLowerCase().includes('sugar') ? 124 : undefined;
        const detectedBP = category === 'report' || category === 'consultation' ? '128/82' : undefined;
        
        let abnormalValues: string[] = [];
        let normalValues: string[] = [];
        let medicines: string[] = [];
        let doctorAdvice = '';
        let medicalTerms: { term: string; explanation: string }[] = [];
        let simpleLanguage = '';
        const lowerTitle = title.toLowerCase();

        if (category === 'blood_test' || category === 'lab' || category === 'pathology') {
          abnormalValues = [
            "LDL Cholesterol: 135 mg/dL (Elevated, target is < 100 mg/dL)",
            "HbA1c: 5.9% (Borderline pre-diabetic, normal is < 5.7%)"
          ];
          normalValues = [
            "Fasting glucose: 92 mg/dL",
            "Triglycerides: 145 mg/dL",
            "Total Cholesterol: 180 mg/dL"
          ];
          medicines = ["Metformin 500mg (discussed for glucose regulation)"];
          doctorAdvice = "Focus on a low-glycemic index diet, reduce saturated fats, increase weekly cardiovascular exercise to 150 minutes, and repeat blood screening panel in 3 months.";
          medicalTerms = [
            { term: "HbA1c", explanation: "Glycated hemoglobin, indicating average blood glucose levels over the past 3 months." },
            { term: "LDL", explanation: "Low-density lipoprotein, commonly known as 'bad' cholesterol." }
          ];
          simpleLanguage = "Your blood test indicates that while your fasting sugar is normal, your long-term glucose indicator (HbA1c) and LDL 'bad' cholesterol are slightly above the healthy threshold. It is recommended to implement lifestyle adjustments.";
        } else if (category === 'prescription') {
          normalValues = ["Symptomatic respiratory clearance verified"];
          medicines = [
            "Albuterol Inhaler (90mcg, inhale 2 puffs every 4 hours as needed for wheezing)",
            "Budesonide preventative inhaler (180mcg, inhale 1 puff daily every morning)"
          ];
          doctorAdvice = "Rinse mouth with water thoroughly after using Budesonide daily. Carry your rescue Albuterol inhaler during physical training.";
          medicalTerms = [
            { term: "Bronchodilator", explanation: "A drug that relaxes muscle spasms in the bronchial tubes, making breathing easier." }
          ];
          simpleLanguage = "This prescription contains a daily steroid controller (Budesonide) to prevent asthma flares, and a fast-acting rescue inhaler (Albuterol) for immediate breathing relief during exercise.";
        } else {
          normalValues = [
            "Lungs clear to auscultation",
            "ECG shows normal sinus rhythm (72 bpm)",
            "Normal visual bones structure"
          ];
          doctorAdvice = "No urgent intervention required. Follow up annually or as scheduled by your primary care doctor.";
          medicalTerms = [
            { term: "Sinus Rhythm", explanation: "The normal, healthy rhythm of the heart controlled by its natural pacemaker." }
          ];
          simpleLanguage = "Your scan/report shows normal physiological structures. Lungs and heart rates are within stable and safe margins.";
        }

        recordsCopy[idx].status = 'organized';
        recordsCopy[idx].aiInsights = {
          summary: `Mock AI extraction analysis for ${title}. Document text processed via PaddleOCR. Clinical notes parsed by Qwen/Llama models.`,
          keyFindings: [
            `Extracted file name: ${fileName}`,
            `Category classified: ${category.toUpperCase()}`,
            detectedBP ? `Detected Vitals: BP ${detectedBP}` : 'Hemoglobin, Glucose, and Lipid values parsed successfully',
            'No critical red flags identified in text structure'
          ],
          recommendations: [
            'Record added to personal healthcare timeline',
            'Share with your family doctor to integrate into care plan',
            'Maintain regular updates of clinical records'
          ],
          riskLevel: lowerTitle.includes('urgent') || lowerTitle.includes('critical') ? 'high' : (abnormalValues.length > 0 ? 'medium' : 'low'),
          detectedVitals: {
            bloodPressure: detectedBP,
            bloodSugar: detectedSugar,
            heartRate: 74
          },
          abnormalValues,
          normalValues,
          medicines,
          doctorAdvice,
          medicalTerms,
          simpleLanguage
        };
        saveRecord(recordsCopy[idx]);
        
        addAuditLog(
          'AI Health Processing Complete',
          'medical_record',
          'MedNexus AI Engine',
          'admin',
          `Completed OCR extraction and health summary for "${title}".`
        );
        reloadData();
      }
    }, 2500);
  };

  const grantConsent = (doctorId: string, permissions: DoctorConnection['permissions'], expiryHours: number) => {
    if (!user || user.role !== 'patient') return;

   const targetDoc =
  getConnections().find(d => d.doctorId === doctorId) || {
    doctorId,
    patientId: user.id,
    patientName: user.fullName,

    doctorName: 'Dr. External Specialist',
    specialization: 'Specialist',
    hospitalName: 'Associated Center',

    email: '',
    phone: '',

    status: 'pending' as const,
    permissions: []
  };

    const grantedAt = new Date().toISOString();
    const expiryDate = new Date(Date.now() + expiryHours * 60 * 60 * 1000).toISOString();

    const connection: DoctorConnection = {
      ...targetDoc,
      status: 'active',
      grantedAt,
      expiryDate,
      permissions
    };

    saveConnection(connection);

    // Automatically update existing medical records to grant doctor access
    const dbRecords = getRecords();
    dbRecords.forEach(rec => {
      if (rec.patientId === user.id && !rec.doctorAccess.includes(doctorId)) {
        rec.doctorAccess.push(doctorId);
        saveRecord(rec);
      }
    });

    addAuditLog(
      'Consent Granted',
      'consent',
      user.fullName,
      'patient',
      `Granted permissions [${permissions.join(', ')}] to ${targetDoc.doctorName} (expires in ${expiryHours}h).`
    );

    reloadData();
  };

  const revokeConsent = (doctorId: string) => {
    if (!user || user.role !== 'patient') return;

    const connectionsList = getConnections();
    const connIdx = connectionsList.findIndex(c => c.doctorId === doctorId);
    if (connIdx >= 0) {
      const docName = connectionsList[connIdx].doctorName;
      connectionsList[connIdx].status = 'revoked';
      saveConnection(connectionsList[connIdx]);

      // Remove access from patient's records
      const dbRecords = getRecords();
      dbRecords.forEach(rec => {
        if (rec.patientId === user.id) {
          rec.doctorAccess = rec.doctorAccess.filter(id => id !== doctorId);
          saveRecord(rec);
        }
      });

      addAuditLog(
        'Consent Revoked',
        'consent',
        user.fullName,
        'patient',
        `Revoked all access consents for ${docName}.`
      );

      reloadData();
    }
  };

  const respondToConsentRequest = (requestId: string, approve: boolean) => {
    if (!user || user.role !== 'patient') return;

    const reqs = getConsentRequests();
    const reqIdx = reqs.findIndex(r => r.id === requestId);
    if (reqIdx >= 0) {
      const req = reqs[idxVal(reqIdx)];
      req.status = approve ? 'approved' : 'rejected';
      saveConsentRequest(req);

      if (approve) {
        // Grant actual consent connection
        grantConsent(
          req.doctorId, 
          req.requestedPermissions as DoctorConnection['permissions'], 
          req.expiryDurationHours
        );
      }

      addAuditLog(
        'Consent Request Decision',
        'consent',
        user.fullName,
        'patient',
        `${approve ? 'Approved' : 'Rejected'} access request from ${req.doctorName}.`
      );

      reloadData();
    }
  };

  const idxVal = (idx: number) => idx;

  const addVital = (
    heartRate: number, 
    bpSys: number, 
    bpDia: number, 
    bloodSugar?: number, 
    sleepHours?: number, 
    steps?: number
  ) => {
    if (!user || user.role !== 'patient') return;

    const newVital: VitalRecord = {
      id: `vit-${Date.now()}`,
      patientId: user.id,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      heartRate,
      bloodPressureSys: bpSys,
      bloodPressureDia: bpDia,
      bloodSugar,
      sleepHours,
      steps
    };

    saveVital(newVital);
    
    addAuditLog(
      'Add Vital Measurement',
      'system',
      user.fullName,
      'patient',
      `Log health metrics: BP ${bpSys}/${bpDia}, HR ${heartRate} bpm, BS ${bloodSugar || 'N/A'} mg/dL.`
    );

    reloadData();
  };

  const emergencyBypass = (patientId: string, hospitalName: string, doctorName: string) => {
    // Generate active connection on the spot with emergency category
    const grantedAt = new Date().toISOString();
    const expiryDate = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(); // 4 hours emergency window

    // Grant access to ALL records of this patient to the ER clinic
    const docId = user?.id || 'emergency-doctor';
    const connection: DoctorConnection = {
  doctorId: docId,

  patientId: patientId,
  patientName: "Emergency Patient",

  doctorName,
  specialization: "Emergency Medicine",
  hospitalName,

  email: user?.email || "er@hospital.ai",
  phone: user?.phone || "911",

  status: "active",
  grantedAt,
  expiryDate,

  permissions: ["read_records", "emergency_access"]
};
    saveConnection(connection);

    // Apply immediate access override
    const dbRecords = getRecords();
    dbRecords.forEach(rec => {
      if (rec.patientId === patientId && !rec.doctorAccess.includes(docId)) {
        rec.doctorAccess.push(docId);
        saveRecord(rec);
      }
    });

    addAuditLog(
      'Emergency Access Bypass',
      'emergency',
      doctorName,
      'doctor',
      `CRITICAL: Triggered emergency record bypass for Patient ID ${patientId}. Access granted for 4 hours.`
    );

    reloadData();
  };

  const createConsentRequest = (patientId: string, reason: string, permissions: ConsentRequest['requestedPermissions']) => {
    if (!user || user.role !== 'doctor') return;

    const newReq: ConsentRequest = {
      id: `req-${Date.now()}`,
      doctorId: user.id,
      doctorName: user.fullName,
      specialization: (user as any).specialization || 'Physician',
      patientId,
      patientName: 'Alex Rivera', // Simulating looking up patient name
      requestDate: new Date().toISOString(),
      status: 'pending',
      reason,
      requestedPermissions: permissions,
      expiryDurationHours: 48
    };

    saveConsentRequest(newReq);

    addAuditLog(
      'Consent Request Initiated',
      'consent',
      user.fullName,
      'doctor',
      `Requested access to records of Patient ID ${patientId} for "${reason}".`
    );

    reloadData();
  };

  return (
    <MedicalRecordContext.Provider value={{
      records,
      connections,
      consentRequests,
      vitals,
      uploadRecord,
      grantConsent,
      revokeConsent,
      respondToConsentRequest,
      addVital,
      emergencyBypass,
      createConsentRequest
    }}>
      {children}
    </MedicalRecordContext.Provider>
  );
};

export const useMedicalRecords = () => {
  const context = useContext(MedicalRecordContext);
  if (context === undefined) {
    throw new Error('useMedicalRecords must be used within a MedicalRecordProvider');
  }
  return context;
};
