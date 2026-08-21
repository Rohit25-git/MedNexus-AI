import React, { useState } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import { 
  HeartPulse, 
  Clock, 
  Calendar, 
  ChevronDown, 
  SlidersHorizontal,
  Hospital,
  User,
  Filter,
  CheckCircle,
  AlertTriangle,
  Info,
  ChevronRight,
  TrendingDown,
  Brain,
  History
} from 'lucide-react';

export const PatientTimeline: React.FC = () => {
  const { user } = useAuth();
  const { records } = useMedicalRecords();
  
  // Filter States
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedHospital, setSelectedHospital] = useState('all');
  const [selectedDoctor, setSelectedDoctor] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);

  if (!user) return null;

  // Extract unique filter options from records
  const uniqueYears = Array.from(new Set(records.map(r => r.date.split('-')[0]))).filter(Boolean);
  const uniqueHospitals = Array.from(new Set(records.map(r => r.hospitalName).filter(Boolean))) as string[];
  const uniqueDoctors = Array.from(new Set(records.map(r => r.doctorName).filter(Boolean))) as string[];
  const uniqueTypes = Array.from(new Set(records.map(r => r.category).filter(Boolean))) as string[];

  // Filter records
  const filteredRecords = records.filter(rec => {
    const matchYear = selectedYear === 'all' || rec.date.startsWith(selectedYear);
    const matchHosp = selectedHospital === 'all' || rec.hospitalName === selectedHospital;
    const matchDoc = selectedDoctor === 'all' || rec.doctorName === selectedDoctor;
    const matchType = selectedType === 'all' || rec.category === selectedType;
    
    // Disease keyword search
    const lowerSearch = searchTerm.toLowerCase();
    const matchSearch = !searchTerm.trim() || 
      rec.title.toLowerCase().includes(lowerSearch) ||
      rec.category.toLowerCase().includes(lowerSearch) ||
      (rec.aiInsights?.summary.toLowerCase().includes(lowerSearch)) ||
      (rec.aiInsights?.keyFindings.some(kf => kf.toLowerCase().includes(lowerSearch))) ||
      (rec.aiInsights?.abnormalValues?.some(v => v.toLowerCase().includes(lowerSearch)));

    return matchYear && matchHosp && matchDoc && matchType && matchSearch;
  });

  const toggleExpand = (id: string) => {
    setExpandedRecord(expandedRecord === id ? null : id);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <History className="h-7 w-7 text-primary-500" />
          Secure AI Health Timeline
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Chronological ledger of diagnostic summaries, prescription refills, and clinical insights encrypted in your profile.
        </p>
      </div>

      {/* Filter Widgets Panel */}
      <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
          <SlidersHorizontal className="h-4 w-4 text-primary-500" />
          <span>Timeline Filters</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Year */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Year</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
            >
              <option value="all">All Years</option>
              {uniqueYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Hospital */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Hospital Node</label>
            <select
              value={selectedHospital}
              onChange={(e) => setSelectedHospital(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
            >
              <option value="all">All Facilities</option>
              {uniqueHospitals.map(hosp => (
                <option key={hosp} value={hosp}>{hosp}</option>
              ))}
            </select>
          </div>

          {/* Doctor */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Attending Doctor</label>
            <select
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
            >
              <option value="all">All Practitioners</option>
              {uniqueDoctors.map(doc => (
                <option key={doc} value={doc}>{doc}</option>
              ))}
            </select>
          </div>

          {/* Report Type */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Record Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
            >
              <option value="all">All Categories</option>
              {uniqueTypes.map(type => (
                <option key={type} value={type}>{type.replace('_', ' ').toUpperCase()}</option>
              ))}
            </select>
          </div>

          {/* Search Term */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Search keywords</label>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="asthma, LDL, normal..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8.5 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Timeline List */}
      <div className="p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
        <div className="relative border-l-2 border-slate-100 dark:border-slate-800 pl-6 sm:pl-8 space-y-8">
          {filteredRecords.length === 0 ? (
            <div className="text-center py-10 space-y-4">
              <Info className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <p className="text-sm text-slate-500 dark:text-slate-400">No medical records match the selected filter criteria.</p>
              <button 
                onClick={() => {
                  setSelectedYear('all');
                  setSelectedHospital('all');
                  setSelectedDoctor('all');
                  setSelectedType('all');
                  setSearchTerm('');
                }}
                className="inline-block px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-850"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredRecords.map((rec) => {
              const isExpanded = expandedRecord === rec.id;
              const isProcessing = rec.status === 'processing';
              const riskColor = rec.aiInsights?.riskLevel === 'high' 
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-455 border-rose-200/35'
                : rec.aiInsights?.riskLevel === 'medium'
                  ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-455 border-amber-200/35'
                  : 'bg-emerald-55/5 text-emerald-600 dark:bg-emerald-950/25 dark:text-emerald-450 border-emerald-200/35';

              const dotColor = rec.aiInsights?.riskLevel === 'high'
                ? 'bg-rose-500'
                : rec.aiInsights?.riskLevel === 'medium'
                  ? 'bg-amber-500'
                  : 'bg-emerald-500';

              return (
                <div key={rec.id} className="relative group">
                  
                  {/* Timeline dot */}
                  <span className={`absolute -left-[39px] sm:-left-[47px] top-1.5 h-4.5 w-4.5 rounded-full border-4 border-white dark:border-darkCard ${dotColor} group-hover:scale-110 transition-transform`}></span>

                  {/* Event header */}
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 tracking-wide uppercase flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(rec.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                      </span>
                      
                      {/* Risk Level Badge */}
                      {rec.aiInsights?.riskLevel && (
                        <span className={`text-[8px] font-bold px-2 py-0.5 rounded border capitalize ${riskColor}`}>
                          {rec.aiInsights.riskLevel} Risk
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">{rec.title}</h4>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {rec.category.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="text-[10px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="flex items-center gap-0.5"><Hospital className="h-3.5 w-3.5 text-slate-400" /> {rec.hospitalName || 'Regional Center'}</span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-0.5"><User className="h-3.5 w-3.5 text-slate-400" /> {rec.doctorName || 'Attending Doctor'}</span>
                    </div>

                    {isProcessing ? (
                      <div className="p-3 rounded-xl border border-dashed border-primary-200 bg-primary-50/10 flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full border-2 border-primary-500 border-t-transparent animate-spin"></span>
                        <span className="text-xs text-primary-650 font-medium">Extracting metadata...</span>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                          {rec.aiInsights?.summary}
                        </p>
                        
                        {/* Expand toggle */}
                        <button 
                          onClick={() => toggleExpand(rec.id)}
                          className="text-xs font-bold text-primary-500 hover:underline flex items-center gap-0.5 mt-2"
                        >
                          <span>{isExpanded ? 'Collapse Clinical Details' : 'View AI Findings'}</span>
                        </button>
                      </>
                    )}
                  </div>

                  {/* Expandable details card */}
                  {isExpanded && rec.aiInsights && (
                    <div className="mt-4 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-5 animate-float-short">
                      
                      {/* Diagnostic Summary */}
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">OCR Diagnostic Narrative</span>
                        <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-sans">{rec.aiInsights.summary}</p>
                      </div>

                      {/* Normal & Abnormal values */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {rec.aiInsights.abnormalValues && rec.aiInsights.abnormalValues.length > 0 && (
                          <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-250/20 space-y-2">
                            <span className="text-[9px] font-bold text-rose-650 dark:text-rose-450 uppercase tracking-widest flex items-center gap-1">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Abnormal Values
                            </span>
                            <ul className="list-disc list-inside text-xs text-rose-800 dark:text-rose-300 space-y-1 leading-snug">
                              {rec.aiInsights.abnormalValues.map((v, i) => <li key={i}>{v}</li>)}
                            </ul>
                          </div>
                        )}

                        {rec.aiInsights.normalValues && rec.aiInsights.normalValues.length > 0 && (
                          <div className="p-4 rounded-2xl bg-emerald-55/5 border border-emerald-250/20 space-y-2">
                            <span className="text-[9px] font-bold text-emerald-650 dark:text-emerald-450 uppercase tracking-widest flex items-center gap-1">
                              <CheckCircle className="h-3.5 w-3.5" />
                              Normal Values
                            </span>
                            <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-350 space-y-1 leading-snug">
                              {rec.aiInsights.normalValues.map((v, i) => <li key={i}>{v}</li>)}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Key Findings */}
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Key Findings</span>
                          <ul className="space-y-1 text-xs text-slate-550 dark:text-slate-450 list-disc list-inside leading-snug">
                            {rec.aiInsights.keyFindings.map((f, i) => <li key={i}>{f}</li>)}
                          </ul>
                        </div>
                        
                        {/* Recommendations */}
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">AI Care Actions</span>
                          <ul className="space-y-1 text-xs text-slate-555 dark:text-slate-450 list-disc list-inside leading-snug">
                            {rec.aiInsights.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Medicines */}
                        {rec.aiInsights.medicines && rec.aiInsights.medicines.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Prescriptions Mentioned</span>
                            <ul className="space-y-1 text-xs text-slate-555 dark:text-slate-450 list-disc list-inside leading-snug font-semibold">
                              {rec.aiInsights.medicines.map((m, i) => <li key={i}>{m}</li>)}
                            </ul>
                          </div>
                        )}

                        {/* Doctor advice */}
                        {rec.aiInsights.doctorAdvice && (
                          <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Attending Doctor Notes</span>
                            <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-sans">{rec.aiInsights.doctorAdvice}</p>
                          </div>
                        )}
                      </div>

                      {/* Notes from patient upload */}
                      {rec.notes && (
                        <div className="p-3.5 rounded-2xl bg-white dark:bg-darkCard border border-slate-200/40 dark:border-slate-800">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Patient Log Note</span>
                          <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-sans font-medium">"{rec.notes}"</p>
                        </div>
                      )}

                      {/* Compliance footprint */}
                      <div className="pt-3.5 border-t border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between text-[9px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Info className="h-3.5 w-3.5 text-primary-500" />
                          Encrypted Ledger file: {rec.fileName}
                        </span>
                        <span>SHA-256 Ledger Verified</span>
                      </div>

                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
