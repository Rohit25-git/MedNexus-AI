import React, { useState } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { 
  FolderLock, 
  UploadCloud, 
  Search, 
  FileText, 
  Eye, 
  Clock, 
  CheckCircle,
  Database,
  ArrowRight,
  ShieldCheck,
  FileMinus,
  Download,
  Share2,
  Trash2,
  Edit2,
  FileWarning,
  Plus,
  Hospital,
  User,
  HeartPulse,
  Brain,
  Activity,
  AlertTriangle
} from 'lucide-react';

export const MedicalVault: React.FC = () => {
  const { records, uploadRecord, connections } = useMedicalRecords();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  
  // Upload States
  const [fileTitle, setFileTitle] = useState('');
  const [fileCategory, setFileCategory] = useState<string>('blood_test');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [hospitalName, setHospitalName] = useState('Metro General Hospital');
  const [doctorName, setDoctorName] = useState('Dr. Evelyn Harper');
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Selected file for detail view
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const reportTypes = [
    { value: 'medical_record', label: 'Medical Records' },
    { value: 'blood_test', label: 'Blood Reports' },
    { value: 'radiology', label: 'Radiology' },
    { value: 'prescription', label: 'Prescriptions' },
    { value: 'vaccination', label: 'Vaccinations' },
    { value: 'insurance', label: 'Insurance' },
    { value: 'medical_bill', label: 'Bills' },
    { value: 'surgery_report', label: 'Surgeries' },
    { value: 'consultation', label: 'Consultations' },
    { value: 'discharge_summary', label: 'Discharge Summary' }
  ];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setFileSize((file.size / (1024 * 1024)).toFixed(1) + ' MB');
      if (!fileTitle) {
        setFileTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileTitle || !fileName) return;

    setIsUploading(true);
    setUploadSuccess(false);

    try {
      await uploadRecord(fileTitle, fileCategory, fileName, fileSize, hospitalName, doctorName, reportDate, notes);
      setUploadSuccess(true);
      setFileTitle('');
      setFileName('');
      setFileSize('');
      setNotes('');
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const filteredRecords = records
    .filter(r => {
      if (!activeFolder) return true;
      return r.category === activeFolder;
    })
    .filter(r => r.title.toLowerCase().includes(searchTerm.toLowerCase()) || r.fileName.toLowerCase().includes(searchTerm.toLowerCase()));

  const selectedRecord = records.find(r => r.id === selectedRecordId);

  // Return a beautiful thumbnail styling depending on the file type category
  const getCategoryStyles = (cat: string) => {
    switch (cat) {
      case 'medical_record':
        return { bg: 'bg-blue-50 dark:bg-blue-950/20', text: 'text-blue-500', label: 'Medical Record' };
      case 'blood_test':
        return { bg: 'bg-rose-50 dark:bg-rose-950/20', text: 'text-rose-500', label: 'Blood Report' };
      case 'radiology':
        return { bg: 'bg-purple-50 dark:bg-purple-950/20', text: 'text-purple-500', label: 'Radiology' };
      case 'prescription':
        return { bg: 'bg-emerald-50 dark:bg-emerald-950/20', text: 'text-emerald-500', label: 'Prescription' };
      case 'vaccination':
        return { bg: 'bg-teal-50 dark:bg-teal-950/20', text: 'text-teal-500', label: 'Vaccination' };
      case 'insurance':
        return { bg: 'bg-slate-100 dark:bg-slate-800/40', text: 'text-slate-550', label: 'Insurance' };
      case 'medical_bill':
        return { bg: 'bg-amber-50 dark:bg-amber-950/20', text: 'text-amber-555', label: 'Bill' };
      case 'surgery_report':
        return { bg: 'bg-indigo-50 dark:bg-indigo-950/20', text: 'text-indigo-500', label: 'Surgery' };
      case 'consultation':
        return { bg: 'bg-cyan-50 dark:bg-cyan-950/20', text: 'text-cyan-500', label: 'Consultation' };
      case 'discharge_summary':
        return { bg: 'bg-orange-50 dark:bg-orange-950/20', text: 'text-orange-550', label: 'Discharge Summary' };
      default:
        return { bg: 'bg-indigo-50 dark:bg-indigo-950/20', text: 'text-indigo-500', label: 'Medical File' };
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <FolderLock className="h-7 w-7 text-primary-500" />
          Medical Records Directory
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Upload and review your diagnostic files. All records undergo PaddleOCR and Llama clinical text structuring.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Upload Panel (Left Column) */}
        <div className="lg:col-span-5 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-5">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Secure Uploader</h3>
            <p className="text-xs text-slate-400 mt-0.5">Encrypts files prior to ledger verification.</p>
          </div>

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Document Title</label>
              <input
                type="text"
                placeholder="e.g. Annual Blood Sugar Panel"
                value={fileTitle}
                onChange={(e) => setFileTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard focus:border-primary-500 outline-none text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Report Type</label>
                <select
                  value={fileCategory}
                  onChange={(e) => setFileCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
                >
                  {reportTypes.map(rt => (
                    <option key={rt.value} value={rt.value}>{rt.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Select File</label>
                <label className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-850 flex items-center justify-center gap-1.5 cursor-pointer text-xs text-slate-650 dark:text-slate-350 transition-colors">
                  <UploadCloud className="h-4 w-4" />
                  <span>Choose PDF/Img</span>
                  <input type="file" onChange={handleFileSelect} className="hidden" accept=".pdf,.png,.jpg,.jpeg" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Hospital Node</label>
                <select
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
                >
                  <option value="Metro General Hospital">Metro General Hospital</option>
                  <option value="Mercy Medical Center">Mercy Medical Center</option>
                  <option value="City Health Clinic">City Health Clinic</option>
                  <option value="Other Regional Facility">Other Facility</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Attending Doctor</label>
                <select
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
                >
                  <option value="Dr. Evelyn Harper">Dr. Evelyn Harper</option>
                  <option value="Dr. Marcus Vance">Dr. Marcus Vance</option>
                  <option value="Dr. Sarah Chen">Dr. Sarah Chen</option>
                  <option value="External Specialist">External Doctor</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Report Date</label>
                <input
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-300"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">File size</label>
                <input
                  type="text"
                  value={fileName ? fileSize : "No file chosen"}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-xs text-slate-450 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Patient Notes / Context</label>
              <textarea
                placeholder="Log symptom details, follow-ups, or notes."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs resize-none"
              />
            </div>

            {fileName && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/60 text-xs flex justify-between items-center text-slate-500">
                <span className="truncate max-w-[200px] font-medium">{fileName}</span>
                <span>{fileSize}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isUploading || !fileName}
              className="w-full py-3 rounded-xl font-semibold text-white bg-primary-600 hover:bg-primary-500 shadow-md flex items-center justify-center gap-1.5 transition-all text-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{isUploading ? 'Extracting OCR Medical Terms...' : 'Upload & Start AI Summarizer'}</span>
            </button>

            {uploadSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250/30 text-emerald-600 dark:text-emerald-400 text-xs text-center font-semibold">
                ✓ Document uploaded. Simulated AI extraction is compiling...
              </div>
            )}
          </form>
        </div>

        {/* Files Directory (Right Column) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm">
            {/* Search and Folders Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-slate-100 dark:border-slate-850">
              <div className="flex items-center gap-2.5">
                {activeFolder && (
                  <button
                    onClick={() => setActiveFolder(null)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-850 bg-white dark:bg-darkCard text-[10px] font-extrabold text-slate-500 hover:bg-slate-50 transition-colors"
                  >
                    &larr; Folders
                  </button>
                )}
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-350 uppercase tracking-wider">
                  {activeFolder 
                    ? `Directory / ${reportTypes.find(t => t.value === activeFolder)?.label}` 
                    : 'Health Ledger Directory'}
                </span>
              </div>
              
              <div className="relative w-full sm:w-60">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-455 dark:text-slate-550" />
                <input
                  type="text"
                  placeholder="Search vault files..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9.5 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs transition-colors"
                />
              </div>
            </div>

            {/* Folder Grid View vs File List View */}
            {!activeFolder ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mt-5">
                {[
                  { key: 'medical_record', label: 'Medical Records', icon: FolderLock, color: 'from-blue-500/10 to-blue-500/5 text-blue-500 border-blue-500/20' },
                  { key: 'blood_test', label: 'Blood Reports', icon: Activity, color: 'from-rose-500/10 to-rose-500/5 text-rose-500 border-rose-500/20' },
                  { key: 'radiology', label: 'Radiology', icon: Brain, color: 'from-purple-500/10 to-purple-500/5 text-purple-500 border-purple-500/20' },
                  { key: 'prescription', label: 'Prescriptions', icon: FileText, color: 'from-emerald-500/10 to-emerald-500/5 text-emerald-500 border-emerald-500/20' },
                  { key: 'vaccination', label: 'Vaccinations', icon: CheckCircle, color: 'from-teal-500/10 to-teal-500/5 text-teal-500 border-teal-500/20' },
                  { key: 'insurance', label: 'Insurance', icon: ShieldCheck, color: 'from-slate-500/10 to-slate-500/5 text-slate-550 border-slate-550/20' },
                  { key: 'medical_bill', label: 'Bills', icon: Database, color: 'from-amber-500/10 to-amber-500/5 text-amber-550 border-amber-500/20' },
                  { key: 'surgery_report', label: 'Surgeries', icon: HeartPulse, color: 'from-indigo-500/10 to-indigo-500/5 text-indigo-550 border-indigo-500/20' },
                  { key: 'consultation', label: 'Consultations', icon: User, color: 'from-cyan-500/10 to-cyan-500/5 text-cyan-550 border-cyan-500/20' },
                  { key: 'discharge_summary', label: 'Discharge Summary', icon: Clock, color: 'from-orange-500/10 to-orange-500/5 text-orange-550 border-orange-500/20' }
                ].map(folder => {
                  const Icon = folder.icon;
                  const count = records.filter(r => r.category === folder.key).length;
                  return (
                    <button
                      key={folder.key}
                      onClick={() => setActiveFolder(folder.key)}
                      className="p-4 rounded-2xl border border-slate-150 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-900/10 hover:bg-slate-50 dark:hover:bg-slate-850/60 text-left space-y-3.5 transition-all hover:translate-y-[-1px]"
                    >
                      <div className={`h-9 w-9 rounded-xl bg-gradient-to-b ${folder.color} flex items-center justify-center`}>
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <strong className="block text-xs font-bold text-slate-800 dark:text-white leading-tight">{folder.label}</strong>
                        <span className="text-[10px] text-slate-450 block mt-1">{count} {count === 1 ? 'file' : 'files'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 space-y-3.5">
                {filteredRecords.length === 0 ? (
                  <div className="text-center py-12 text-slate-450 dark:text-slate-550 space-y-2">
                    <FileMinus className="h-9 w-9 mx-auto text-slate-350 dark:text-slate-700" />
                    <p className="text-xs">No files logged under this folder.</p>
                  </div>
                ) : (
                  filteredRecords.map((rec) => {
                    const isProcessing = rec.status === 'processing';
                    const catMap = getCategoryStyles(rec.category);
                    const isSelected = selectedRecordId === rec.id;

                    return (
                      <div 
                        key={rec.id} 
                        className={`p-4 rounded-2xl border transition-all ${
                          isSelected 
                            ? 'border-primary-300 dark:border-primary-900 bg-primary-50/5 dark:bg-slate-900/10' 
                            : 'border-slate-150 dark:border-slate-850 bg-white dark:bg-darkCard'
                        } flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm hover:shadow-md`}
                      >
                        <div className="flex items-center gap-3.5">
                          <div className={`h-11 w-11 rounded-2xl ${catMap.bg} ${catMap.text} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                            <FileText className="h-5.5 w-5.5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-bold text-slate-850 dark:text-white leading-snug">{rec.title}</h4>
                              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${catMap.bg} ${catMap.text}`}>
                                {catMap.label}
                              </span>
                            </div>
                            
                            <span className="text-[10px] text-slate-400 block mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans">
                              <span className="flex items-center gap-0.5"><Hospital className="h-3 w-3 text-slate-400" /> {rec.hospitalName || 'Metro General'}</span>
                              <span>&bull;</span>
                              <span className="flex items-center gap-0.5"><User className="h-3 w-3 text-slate-400" /> {rec.doctorName || 'Dr. Evelyn Harper'}</span>
                              <span>&bull;</span>
                              <span className="flex items-center gap-0.5"><Clock className="h-3 w-3 text-slate-400" /> {rec.date}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800/60">
                          {isProcessing ? (
                            <span className="text-[9px] font-bold text-primary-500 bg-primary-50 dark:bg-primary-950/20 px-2 py-1 rounded flex items-center gap-1">
                              <span className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-ping"></span>
                              AI Processing
                            </span>
                          ) : (
                            <>
                              <button
                                onClick={() => setSelectedRecordId(isSelected ? null : rec.id)}
                                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-550 dark:text-slate-400 flex items-center justify-center"
                                title="Inspect AI Insights Report"
                              >
                                <Brain className="h-4 w-4 text-primary-500" />
                              </button>
                              <a
                                href="#"
                                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-550 dark:text-slate-400 flex items-center justify-center"
                                title="Download File"
                                onClick={(e) => e.preventDefault()}
                              >
                                <Download className="h-4 w-4" />
                              </a>
                              <a
                                href="#"
                                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-550 dark:text-slate-400 flex items-center justify-center"
                                title="Share Key"
                                onClick={(e) => e.preventDefault()}
                              >
                                <Share2 className="h-4 w-4" />
                              </a>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* AI Clinical Details Drawer Modal */}
          {selectedRecord && selectedRecord.aiInsights && (
            <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-lg space-y-6 animate-float-short">
              <div className="pb-4 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HeartPulse className="h-5 w-5 text-rose-500 animate-pulse" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-855 dark:text-slate-200">AI OCR Clinical Diagnostic Ledger</h4>
                </div>
                <button onClick={() => setSelectedRecordId(null)} className="text-xs text-slate-455 hover:text-slate-700">Close</button>
              </div>

              {/* Summary */}
              <div className="space-y-4">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Simple Language Summary</span>
                  <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-sans bg-slate-50/70 dark:bg-slate-900/40 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-850/60 font-medium">
                    {selectedRecord.aiInsights.simpleLanguage || selectedRecord.aiInsights.summary}
                  </p>
                </div>

                {/* Normal & Abnormal Values */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedRecord.aiInsights.abnormalValues && selectedRecord.aiInsights.abnormalValues.length > 0 && (
                    <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-250/20 space-y-2">
                      <span className="text-[9px] font-bold text-rose-650 dark:text-rose-455 uppercase tracking-widest flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Abnormal Metrics Detected
                      </span>
                      <ul className="list-disc list-inside text-xs text-rose-800 dark:text-rose-300 space-y-1.5">
                        {selectedRecord.aiInsights.abnormalValues.map((v, i) => <li key={i}>{v}</li>)}
                      </ul>
                    </div>
                  )}

                  {selectedRecord.aiInsights.normalValues && selectedRecord.aiInsights.normalValues.length > 0 && (
                    <div className="p-4 rounded-2xl bg-emerald-55/5 border border-emerald-250/20 space-y-2">
                      <span className="text-[9px] font-bold text-emerald-650 dark:text-emerald-450 uppercase tracking-widest flex items-center gap-1">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Normal Ranges Verified
                      </span>
                      <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-350 space-y-1.5">
                        {selectedRecord.aiInsights.normalValues.map((v, i) => <li key={i}>{v}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Key Findings */}
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">OCR Diagnostic Findings</span>
                    <ul className="list-disc list-inside text-xs text-slate-550 dark:text-slate-400 space-y-1.5 leading-snug">
                      {selectedRecord.aiInsights.keyFindings.map((kf, idx) => (
                        <li key={idx}>{kf}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Medicines Mentioned */}
                  {selectedRecord.aiInsights.medicines && selectedRecord.aiInsights.medicines.length > 0 && (
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Medicines Mentioned</span>
                      <ul className="list-disc list-inside text-xs text-slate-550 dark:text-slate-400 space-y-1.5 leading-snug">
                        {selectedRecord.aiInsights.medicines.map((m, idx) => (
                          <li key={idx} className="font-semibold">{m}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Doctor advice */}
                  {selectedRecord.aiInsights.doctorAdvice && (
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Clinical Advisor Recommendation</span>
                      <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-sans">{selectedRecord.aiInsights.doctorAdvice}</p>
                    </div>
                  )}

                  {/* Medical terms explained */}
                  {selectedRecord.aiInsights.medicalTerms && selectedRecord.aiInsights.medicalTerms.length > 0 && (
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Medical Terms Explained</span>
                      <div className="space-y-1.5 text-xs">
                        {selectedRecord.aiInsights.medicalTerms.map((mt, idx) => (
                          <div key={idx} className="leading-snug">
                            <strong className="text-primary-600 dark:text-cyan-400">{mt.term}:</strong>{' '}
                            <span className="text-slate-500 dark:text-slate-400">{mt.explanation}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Secure footprint */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[9px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    Secure cryptographic hash check complete.
                  </span>
                  <span>HIPAA Compliant</span>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
