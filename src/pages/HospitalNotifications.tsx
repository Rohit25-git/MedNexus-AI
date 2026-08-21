import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Bell, 
  Clock, 
  Check, 
  Trash2, 
  Building, 
  UserCheck, 
  ShieldAlert, 
  Info 
} from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  type: 'emergency' | 'doctor' | 'transfer' | 'system';
  read: boolean;
}

export const HospitalNotifications: React.FC = () => {
  const { user } = useAuth();
  
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: '1', title: 'ER Bypass Overload Alert', desc: 'Patient Rohit Jenkins has triggered a critical emergency token bypass override.', time: '12 mins ago', type: 'emergency', read: false },
    { id: '2', title: 'New Physician Registered', desc: 'Clinician Dr. John Carter registered and verified under Emergency Medicine.', time: '2 hours ago', type: 'doctor', read: false },
    { id: '3', title: 'Patient Discharged', desc: 'Patient Sarah Jenkins has been discharged from Bed 10 Cardiology Unit.', time: '1 day ago', type: 'transfer', read: true }
  ]);

  if (!user || user.role !== 'hospital') return null;

  const handleMarkRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleDelete = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'emergency':
        return <ShieldAlert className="h-5 w-5 text-rose-500 animate-pulse" />;
      case 'doctor':
        return <UserCheck className="h-5 w-5 text-primary-500" />;
      case 'transfer':
        return <Building className="h-5 w-5 text-indigo-500" />;
      default:
        return <Info className="h-5 w-5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Bell className="h-7 w-7 text-primary-500" />
            Hospital Alerts center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review critical triage alarms, staff registrations, and admissions schedules.
          </p>
        </div>

        {notifications.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllRead}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-855 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-350"
            >
              Mark all read
            </button>
            <button
              onClick={handleClearAll}
              className="px-3 py-1.5 bg-rose-500/5 hover:bg-rose-500/10 text-rose-600 border border-rose-500/10 rounded-xl text-xs font-bold"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* List */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
        <div className="space-y-4">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <Bell className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <p className="text-xs">Your hospital administration alerts inbox is currently empty.</p>
            </div>
          ) : (
            notifications.map(n => (
              <div 
                key={n.id}
                className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                  n.read 
                    ? 'border-slate-100 dark:border-slate-805 bg-white dark:bg-darkCard opacity-75' 
                    : 'border-primary-100 dark:border-primary-950/20 bg-primary-50/5 dark:bg-slate-900/10 shadow-sm'
                }`}
              >
                <div className="flex gap-3.5 items-start">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    n.read ? 'bg-slate-100 dark:bg-slate-800 text-slate-400' : 'bg-primary-50/15 text-primary-600'
                  }`}>
                    {getIcon(n.type)}
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className={`text-xs font-bold text-slate-855 dark:text-white ${n.read ? 'font-medium' : 'font-black'}`}>{n.title}</h4>
                      {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-primary-600"></span>}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">{n.desc}</p>
                    <span className="text-[10px] text-slate-400 block mt-1 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {n.time}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 items-center flex-shrink-0 pt-0.5">
                  {!n.read && (
                    <button
                      onClick={() => handleMarkRead(n.id)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/5"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(n.id)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-850 text-slate-400 hover:text-rose-500 hover:bg-rose-500/5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
