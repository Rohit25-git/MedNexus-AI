import React, { useState } from 'react';
import { useMedicalRecords } from '../context/MedicalRecordContext';
import { useAuth } from '../context/AuthContext';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { 
  Heart, 
  Activity, 
  Plus, 
  ShieldCheck, 
  TrendingUp, 
  Sparkles, 
  Droplet, 
  Smile, 
  AlertCircle,
  HelpCircle,
  Clock,
  Sparkle
} from 'lucide-react';

export const DailyVitals: React.FC = () => {
  const { user } = useAuth();
  const { vitals, addVital } = useMedicalRecords();
  
  // Tab chart selection
  const [activeChartTab, setActiveChartTab] = useState('bp');

  // Manual Inputs Form
  const [heartRate, setHeartRate] = useState('72');
  const [bpSys, setBpSys] = useState('120');
  const [bpDia, setBpDia] = useState('80');
  const [bloodSugar, setBloodSugar] = useState('95');
  const [weight, setWeight] = useState('75');
  const [height, setHeight] = useState('178');
  const [temp, setTemp] = useState('98.6');
  const [spo2, setSpo2] = useState('98');
  const [sleepHours, setSleepHours] = useState('7.5');
  const [waterIntake, setWaterIntake] = useState('2000');
  const [exercise, setExercise] = useState('30');
  const [mood, setMood] = useState('Good');
  const [symptoms, setSymptoms] = useState('');
  const [medTaken, setMedTaken] = useState(true);
  const [painLevel, setPainLevel] = useState(2);

  const [logSuccess, setLogSuccess] = useState(false);

  if (!user) return null;

  // Calculate BMI
  const weightKg = parseFloat(weight) || 0;
  const heightM = (parseFloat(height) || 0) / 100;
  const bmiVal = heightM > 0 ? (weightKg / (heightM * heightM)).toFixed(1) : '0.0';

  const handleLogVitals = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Add vital logs inside context
    addVital(
      Number(heartRate),
      Number(bpSys),
      Number(bpDia),
      bloodSugar ? Number(bloodSugar) : undefined,
      sleepHours ? Number(sleepHours) : undefined,
      exercise ? Number(exercise) : undefined
    );

    setLogSuccess(true);
    setSymptoms('');
    setTimeout(() => setLogSuccess(false), 3000);
  };

  // Recharts mock datasets constructed from vitals
  const chartData = vitals.map((v, i) => {
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dateLabel = v.date ? new Date(v.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : dayNames[i % 7];
    return {
      date: dateLabel,
      heartRate: v.heartRate,
      systolic: v.bloodPressureSys,
      diastolic: v.bloodPressureDia,
      sugar: v.bloodSugar || 95 + (i % 3) * 5,
      sleep: v.sleepHours || 7.0,
      exercise: v.steps ? Math.round(v.steps / 100) : 30 + (i % 4) * 10, // exercise mins
      water: 1800 + (i % 5) * 200, // ml
      weight: 75.4 - (i * 0.1) // slow weight decrease simulation
    };
  });

  // Score calculations
  const totalLogs = vitals.length;
  let todayScore = 86;
  let weeklyScore = 84;
  let monthlyScore = 82;
  
  if (totalLogs > 0) {
    const lastLog = vitals[totalLogs - 1];
    const normalBp = lastLog.bloodPressureSys <= 130 && lastLog.bloodPressureDia <= 85;
    const normalHr = lastLog.heartRate >= 60 && lastLog.heartRate <= 85;
    if (normalBp && normalHr) todayScore = 92;
    else if (!normalBp && !normalHr) todayScore = 74;
    else todayScore = 83;
  }

  // AI insights indicators mapping
  const insights = [
    { type: 'success', title: 'Blood Pressure Stable', desc: 'Your systolic/diastolic ratios remain in optimal ranges for 5 consecutive days.', time: 'Just now' },
    { type: 'success', title: 'Weight Decreasing', desc: 'A steady downward trend of 0.4kg logged this week. Excellent calorie burn rate.', time: '1 hour ago' },
    { type: 'warning', title: 'Morning Sugar Alert', desc: 'Your fasting blood sugar (124 mg/dL) was borderline elevated. Monitor carb intake today.', time: '2 hours ago' },
    { type: 'info', title: 'Exercise Suggestion', desc: 'You logged 45 minutes of aerobic activity. Target a 30-minute walk today to maintain your streak.', time: 'Daily Tip' },
    { type: 'info', title: 'Hydration Target', desc: 'You logged 2,000ml of water. Drink 2 additional cups to reach your 2,500ml optimal daily metabolic ceiling.', time: 'Reminder' }
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <Activity className="h-7 w-7 text-primary-500" />
          Health Monitoring Portal
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Log daily vitals metrics and track cardiovascular trends mapped dynamically via secure analytics charts.
        </p>
      </div>

      {/* Health Scores Block */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Today's Health Score", score: todayScore, color: "text-emerald-555 bg-emerald-500/5 border-emerald-500/10" },
          { label: "Weekly Avg Score", score: weeklyScore, color: "text-primary-600 bg-primary-500/5 border-primary-500/10" },
          { label: "Monthly Care Rating", score: monthlyScore, color: "text-indigo-650 bg-indigo-500/5 border-indigo-550/10" }
        ].map((sc, i) => (
          <div key={i} className={`p-5 rounded-2xl border text-center space-y-2 shadow-sm ${sc.color}`}>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">{sc.label}</span>
            <span className="text-3xl font-black block tracking-tight">{sc.score} <span className="text-xs font-normal opacity-60">/ 100</span></span>
            <div className="w-16 h-1 mx-auto bg-slate-200/50 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-current" style={{ width: `${sc.score}%` }}></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Vitals Form (Left Column) */}
        <div className="lg:col-span-5 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Log Daily Bio-Metrics</h3>
            <p className="text-xs text-slate-400 mt-0.5">Vitals updates automatically refine the AI health timeline.</p>
          </div>

          <form onSubmit={handleLogVitals} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Heart Rate (bpm)</label>
                <input
                  type="number"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">BP Sys (mmHg)</label>
                <input
                  type="number"
                  value={bpSys}
                  onChange={(e) => setBpSys(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">BP Dia (mmHg)</label>
                <input
                  type="number"
                  value={bpDia}
                  onChange={(e) => setBpDia(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Sugar (mg/dL)</label>
                <input
                  type="number"
                  value={bloodSugar}
                  onChange={(e) => setBloodSugar(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Weight (kg)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Height (cm)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Temp (°F)</label>
                <input
                  type="number"
                  step="0.1"
                  value={temp}
                  onChange={(e) => setTemp(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">SpO2 (%)</label>
                <input
                  type="number"
                  value={spo2}
                  onChange={(e) => setSpo2(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Calculated BMI</label>
                <div className="w-full py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-center font-bold text-slate-650 dark:text-slate-350">
                  {bmiVal}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Sleep (Hours)</label>
                <input
                  type="number"
                  step="0.5"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Water (ml)</label>
                <input
                  type="number"
                  value={waterIntake}
                  onChange={(e) => setWaterIntake(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Exercise (Mins)</label>
                <input
                  type="number"
                  value={exercise}
                  onChange={(e) => setExercise(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-center"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Current Mood</label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs text-slate-700 dark:text-slate-350"
                >
                  <option value="Great">Great</option>
                  <option value="Good">Good</option>
                  <option value="Neutral">Neutral</option>
                  <option value="Tired">Tired</option>
                  <option value="Stressed">Stressed</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase block">Pain Level (1-10)</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={painLevel}
                  onChange={(e) => setPainLevel(Number(e.target.value))}
                  className="w-full mt-2 h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-[10px] text-slate-400 text-center block font-semibold">Intensity: {painLevel}/10</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase block">Symptom Log</label>
              <input
                type="text"
                placeholder="e.g. Mild dry cough in morning"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard outline-none text-xs"
              />
            </div>

            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={medTaken}
                onChange={(e) => setMedTaken(e.target.checked)}
                className="rounded text-primary-500 focus:ring-primary-500" 
                id="medCheckbox"
              />
              <label htmlFor="medCheckbox" className="text-xs text-slate-600 dark:text-slate-400 cursor-pointer">Daily prescribed controller medicines taken</label>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md flex items-center justify-center gap-1.5 transition-all text-xs"
            >
              <Plus className="h-4.5 w-4.5" />
              <span>Record Daily Entry</span>
            </button>

            {logSuccess && (
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250/20 text-emerald-600 dark:text-emerald-450 text-[10px] text-center font-bold">
                ✓ Vital sign ledger updated successfully.
              </div>
            )}
          </form>
        </div>

        {/* Charts & Insights (Right Column) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Recharts Analytics Card */}
          <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-850">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">Vitals Trend Graphs</h3>
              
              {/* Select Chart Tab */}
              <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto">
                {[
                  { id: 'bp', label: 'BP' },
                  { id: 'hr', label: 'HR' },
                  { id: 'sugar', label: 'Sugar' },
                  { id: 'sleep', label: 'Sleep' },
                  { id: 'exercise', label: 'Exercise' },
                  { id: 'water', label: 'Water' },
                  { id: 'weight', label: 'Weight' }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setActiveChartTab(t.id)}
                    className={`px-3 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-colors ${
                      activeChartTab === t.id
                        ? 'bg-primary-100 dark:bg-primary-950/30 text-primary-650 dark:text-cyan-400'
                        : 'text-slate-400 hover:text-slate-650'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rendering selected chart */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {activeChartTab === 'bp' ? (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} domain={[60, 160]} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="systolic" stroke="#f43f5e" name="Systolic (mmHg)" strokeWidth={2.5} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="diastolic" stroke="#6366f1" name="Diastolic (mmHg)" strokeWidth={2.5} />
                  </LineChart>
                ) : activeChartTab === 'hr' ? (
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} domain={[50, 110]} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: 'none' }} />
                    <Area type="monotone" dataKey="heartRate" stroke="#ec4899" fillOpacity={1} fill="url(#colorHr)" name="Heart Rate (bpm)" strokeWidth={2.5} />
                  </AreaChart>
                ) : activeChartTab === 'sugar' ? (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} domain={[70, 150]} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: 'none' }} />
                    <Line type="monotone" dataKey="sugar" stroke="#f59e0b" name="Glucose (mg/dL)" strokeWidth={2.5} />
                  </LineChart>
                ) : activeChartTab === 'sleep' ? (
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} domain={[4, 10]} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: 'none' }} />
                    <Area type="monotone" dataKey="sleep" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSleep)" name="Sleep (Hours)" strokeWidth={2.5} />
                  </AreaChart>
                ) : activeChartTab === 'exercise' ? (
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: 'none' }} />
                    <Bar dataKey="exercise" fill="#10b981" radius={[4, 4, 0, 0]} name="Exercise (Minutes)" />
                  </BarChart>
                ) : activeChartTab === 'water' ? (
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: 'none' }} />
                    <Bar dataKey="water" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Water Intake (ml)" />
                  </BarChart>
                ) : (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} domain={[70, 80]} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: 'none' }} />
                    <Line type="monotone" dataKey="weight" stroke="#8b5cf6" name="Weight (kg)" strokeWidth={2.5} />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Clinical Insights cards */}
          <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              <Sparkles className="h-4 w-4 text-primary-500 animate-pulse" />
              <span>AI Vitals Analysis & Insights</span>
            </div>

            <div className="space-y-3">
              {insights.map((ins, idx) => (
                <div 
                  key={idx} 
                  className={`p-3.5 rounded-2xl border text-xs flex gap-3 items-start ${
                    ins.type === 'success' 
                      ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-850 dark:text-emerald-300'
                      : ins.type === 'warning'
                        ? 'bg-rose-500/5 border-rose-500/10 text-rose-850 dark:text-rose-300'
                        : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/40 dark:border-slate-850 text-slate-700 dark:text-slate-350'
                  }`}
                >
                  {ins.type === 'success' ? (
                    <ShieldCheck className="h-4.5 w-4.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  ) : ins.type === 'warning' ? (
                    <AlertCircle className="h-4.5 w-4.5 text-rose-500 flex-shrink-0 mt-0.5 animate-bounce" />
                  ) : (
                    <Sparkle className="h-4.5 w-4.5 text-primary-500 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <span className="font-bold block">{ins.title}</span>
                    <p className="opacity-90 leading-relaxed font-sans">{ins.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Wearables & IoT Ready Sync Card */}
          <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-sm space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-850 dark:text-slate-200">
              <Activity className="h-4.5 w-4.5 text-primary-500 animate-pulse" />
              <span>Wearable Devices & IoT Integrations</span>
            </div>
            
            <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
              Connect your smartwatch or smart oximeter to automatically import metrics directly into your MedNexus ledger timeline.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
              {[
                { name: 'Apple Watch / Fitbit', desc: 'Heart rate & Sleep' },
                { name: 'Smart Glucometer', desc: 'Glucose streams' },
                { name: 'Smart BP Monitor', desc: 'Systolic/Diastolic' }
              ].map((device, idx) => (
                <button
                  key={idx}
                  onClick={() => alert(`Wearable Sync Authorized: Connected to ${device.name}`)}
                  className="p-3 rounded-xl border border-slate-150 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-850 text-left space-y-1 transition-colors"
                >
                  <span className="font-bold text-[10px] text-slate-700 dark:text-slate-350 block leading-tight">{device.name}</span>
                  <span className="text-[8px] text-slate-400 block">{device.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
