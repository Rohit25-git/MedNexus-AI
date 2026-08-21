import {
  DEFAULT_ADMIN,
  INITIAL_RECORDS,
  INITIAL_CONNECTIONS,
  INITIAL_VITALS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CONSENT_REQUESTS
} from '../constants/dummyData';
import { PatientProfile, DoctorProfile, HospitalProfile, AdminProfile, MedicalRecord, DoctorConnection, VitalRecord, AuditLog, ConsentRequest, UserProfile } from '../types';

const KEYS = {
  USERS: 'mednexus_users',
  RECORDS: 'mednexus_records',
  CONNECTIONS: 'mednexus_connections',
  VITALS: 'mednexus_vitals',
  AUDIT_LOGS: 'mednexus_audit_logs',
  CONSENT_REQUESTS: 'mednexus_consent_requests',

  QR_TOKENS: 'mednexus_qr_tokens',

  INITIALIZED: 'mednexus_initialized'
};

export const initializeDB = () => {
  if (localStorage.getItem(KEYS.INITIALIZED)) return;

  const users: UserProfile[] = [
    DEFAULT_ADMIN
  ];

  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  localStorage.setItem(KEYS.RECORDS, JSON.stringify([]));
  localStorage.setItem(KEYS.CONNECTIONS, JSON.stringify([]));
  localStorage.setItem(KEYS.VITALS, JSON.stringify([]));
  localStorage.setItem(KEYS.AUDIT_LOGS, JSON.stringify([]));
  localStorage.setItem(KEYS.CONSENT_REQUESTS, JSON.stringify([]));
  localStorage.setItem(KEYS.INITIALIZED, 'true');
};

// Users
export const getUsers = (): UserProfile[] => {
  initializeDB();
  return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
};

export const saveUser = (user: UserProfile) => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === user.id || u.email === user.email);
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
};

export const getUserByEmail = (email: string): UserProfile | undefined => {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
};

export const getUserById = (id: string): UserProfile | undefined => {
  return getUsers().find(u => u.id === id);
};

// Medical Records
export const getRecords = (): MedicalRecord[] => {
  initializeDB();
  return JSON.parse(localStorage.getItem(KEYS.RECORDS) || '[]');
};

export const getRecordsByPatientId = (patientId: string): MedicalRecord[] => {
  return getRecords().filter(r => r.patientId === patientId);
};

export const saveRecord = (record: MedicalRecord) => {
  const records = getRecords();
  const index = records.findIndex(r => r.id === record.id);
  if (index >= 0) {
    records[index] = record;
  } else {
    records.push(record);
  }
  localStorage.setItem(KEYS.RECORDS, JSON.stringify(records));
};

// Connections
export const getConnections = (): DoctorConnection[] => {
  initializeDB();
  return JSON.parse(localStorage.getItem(KEYS.CONNECTIONS) || '[]');
};

export const saveConnection = (conn: DoctorConnection) => {
  const conns = getConnections();
  const index = conns.findIndex(c => c.doctorId === conn.doctorId);
  if (index >= 0) {
    conns[index] = conn;
  } else {
    conns.push(conn);
  }
  localStorage.setItem(KEYS.CONNECTIONS, JSON.stringify(conns));
};

// Vitals
export const getVitals = (patientId: string): VitalRecord[] => {
  initializeDB();
  const allVitals: VitalRecord[] = JSON.parse(localStorage.getItem(KEYS.VITALS) || '[]');
  return allVitals.filter(v => v.patientId === patientId).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

export const saveVital = (vital: VitalRecord) => {
  initializeDB();
  const allVitals: VitalRecord[] = JSON.parse(localStorage.getItem(KEYS.VITALS) || '[]');
  allVitals.push(vital);
  localStorage.setItem(KEYS.VITALS, JSON.stringify(allVitals));
};

// Audit Logs
export const getAuditLogs = (): AuditLog[] => {
  initializeDB();
  return JSON.parse(localStorage.getItem(KEYS.AUDIT_LOGS) || '[]');
};

export const addAuditLog = (
  action: string,
  category: AuditLog['category'],
  actorName: string,
  actorRole: AuditLog['actorRole'],
  details: string
) => {
  const logs = getAuditLogs();

  const newLog: AuditLog = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    action,
    category,
    actorName,
    actorRole,
    details,
    ipAddress: '192.168.1.' + Math.floor(Math.random() * 254 + 1)
  };

  logs.unshift(newLog);

  localStorage.setItem(
    KEYS.AUDIT_LOGS,
    JSON.stringify(logs.slice(0, 200))
  );
};
// Consent Requests
export const getConsentRequests = (): ConsentRequest[] => {
  initializeDB();
  return JSON.parse(localStorage.getItem(KEYS.CONSENT_REQUESTS) || '[]');
};

export const saveConsentRequest = (req: ConsentRequest) => {
  const reqs = getConsentRequests();
  const index = reqs.findIndex(r => r.id === req.id);
  if (index >= 0) {
    reqs[index] = req;
  } else {
    reqs.push(req);
  }
  localStorage.setItem(KEYS.CONSENT_REQUESTS, JSON.stringify(reqs));
};
// --------------------
// QR Tokens
// --------------------

export const getQrTokens = () => {
  initializeDB();
  return JSON.parse(localStorage.getItem(KEYS.QR_TOKENS) || '[]');
};

export const saveQrToken = (token: any) => {
  const tokens = getQrTokens();

  const index = tokens.findIndex((t: any) => t.id === token.id);

  if (index >= 0) {
    tokens[index] = token;
  } else {
    tokens.push(token);
  }

  localStorage.setItem(KEYS.QR_TOKENS, JSON.stringify(tokens));
};

export const getQrToken = (id: string) => {
    const tokens = getQrTokens();

    console.log("Searching:", id);
    console.log("Available Tokens:", tokens);

    return tokens.find((t: any) => t.id === id);
};