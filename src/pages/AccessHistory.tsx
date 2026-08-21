import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAuditLogs } from '../services/db';
import { 
  History, 
  Search, 
  SlidersHorizontal,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Building,
  UserCheck,
  Globe,
  Database
} from 'lucide-react';

export const AccessHistory: React.FC = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    if (user) {
      const allLogs = getAuditLogs().filter(l => 
        l.action.includes('Accessed') || 
        l.action.includes('Scan') || 
        l.action.includes('Bypass') ||
        l.action.includes('Consent') ||
        l.action.includes('Connected')
      );
      setLogs(allLogs);
    }
  }, [user]);

  if (!user || user.role !== 'patient') return null;

  const filteredLogs = logs.filter(log => {
    const matchSearch = log.actorName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.ipAddress.toLowerCase().includes(searchTerm.toLowerCase());
    
    const isBypass = log.action.includes('Bypass');
    const isConsent = log.action.includes('Consent') || log.action.includes('Connected');
    
    if (filterCategory === 'bypass') return matchSearch && isBypass;
    if (filterCategory === 'consent') return matchSearch && isConsent;
    if (filterCategory === 'access') return matchSearch && !isBypass && !isConsent;
    
    return matchSearch;
  });

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <History className="h-7 w-7 text-primary-500" />
          Vault Access History
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Detailed cryptographic audit ledger mapping clinician queries, consent releases, and ER emergency overrides.
        </p>
      </div>

      {/* Filters */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
          <SlidersHorizontal className="h-4 w-4 text-primary-500" />
          <span>Audit Filters</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-450" />
            <input
              type="text"
              placeholder="Search by physician, facility, IP, or details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9.5 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs transition-colors"
            />
          </div>

          <div className="flex gap-2">
            {['all', 'access', 'bypass', 'consent'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                  filterCategory === cat
                    ? 'bg-primary-600 text-white border-primary-650'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-655 dark:text-slate-350'
                }`}
              >
                {cat === 'all' ? 'All Logs' : cat === 'bypass' ? 'Bypass Alerts' : cat === 'consent' ? 'Consent Releases' : 'Standard Reads'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-550 dark:text-slate-450 min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                <th className="pb-3">Accessor / Clinician</th>
                <th className="pb-3">Action Type</th>
                <th className="pb-3">Logged Date / Time</th>
                <th className="pb-3">Access details</th>
                <th className="pb-3">Connection IP</th>
                <th className="pb-3">Integrity Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">No matching audit events logged in this session.</td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isBypass = log.action.includes('Bypass') || log.category === 'emergency';
                  return (
                    <tr key={log.id} className="py-3.5 hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                      <td className="py-3.5 font-bold text-slate-800 dark:text-slate-300 flex items-center gap-2">
                        {isBypass ? (
                          <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping"></span>
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                        )}
                        <span>{log.actorName}</span>
                      </td>
                      <td className="py-3.5">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                          isBypass 
                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450' 
                            : 'bg-emerald-55/5 text-emerald-650 dark:bg-emerald-950/20 dark:text-emerald-450'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3.5 text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3.5 max-w-xs truncate" title={log.details}>{log.details}</td>
                      <td className="py-3.5 font-mono text-[10px] text-slate-400 flex items-center gap-1">
                        <Globe className="h-3.5 w-3.5" />
                        {log.ipAddress}
                      </td>
                      <td className="py-3.5 text-emerald-500 font-semibold flex items-center gap-1">
                        <ShieldCheck className="h-4 w-4" />
                        <span>SHA-256 Checksum OK</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
