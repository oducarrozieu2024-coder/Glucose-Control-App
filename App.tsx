import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Plus, 
  Utensils, 
  Syringe, 
  Brain, 
  User, 
  Home, 
  ChevronRight, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Bell,
  LogOut,
  Stethoscope,
  Building2,
  Filter,
  Calendar,
  Clock
} from 'lucide-react';
import { GlucoseChart } from './components/GlucoseChart';
import { GlucoseReading, InsulinLog, MealLog, ViewState, Insight, InsulinType, UserProfile } from './types';
import { generateGlucoseData, MOCK_INSULIN_LOGS, MOCK_MEAL_LOGS } from './services/mockData';
import { analyzeHealthData } from './services/geminiService';
import { Onboarding } from './components/Onboarding';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [glucoseData, setGlucoseData] = useState<GlucoseReading[]>([]);
  const [insulinLogs, setInsulinLogs] = useState<InsulinLog[]>(MOCK_INSULIN_LOGS);
  const [mealLogs, setMealLogs] = useState<MealLog[]>(MOCK_MEAL_LOGS);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Modal State
  const [showLogModal, setShowLogModal] = useState(false);
  const [logType, setLogType] = useState<'meal' | 'insulin' | 'exercise'>('meal');
  
  // Form Data State
  const [logFormData, setLogFormData] = useState({
    insulinType: InsulinType.Rapid,
    units: '',
    foodName: '',
    carbs: '',
    activityType: 'Running',
    duration: ''
  });

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Load initial data and check profile
  useEffect(() => {
    setGlucoseData(generateGlucoseData());
    
    const savedProfile = localStorage.getItem('glucoSense_profile');
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
    }
  }, []);

  const handleOnboardingComplete = (profile: UserProfile) => {
    localStorage.setItem('glucoSense_profile', JSON.stringify(profile));
    setUserProfile(profile);
  };

  const handleLogout = () => {
    if (confirm("Are you sure you want to reset your profile?")) {
      localStorage.removeItem('glucoSense_profile');
      setUserProfile(null);
    }
  };

  const getCurrentReading = () => glucoseData[glucoseData.length - 1];

  const getTrendIcon = (trend: string, size: number = 24) => {
    switch(trend) {
      case 'rising': return <TrendingUp size={size} className="text-amber-500" />;
      case 'rapid-rise': return <TrendingUp size={size} className="text-red-500 transform -rotate-12" />;
      case 'falling': return <TrendingDown size={size} className="text-amber-500" />;
      case 'rapid-fall': return <TrendingDown size={size} className="text-red-500 transform rotate-12" />;
      default: return <Minus size={size} className="text-teal-500" />;
    }
  };

  const handleGenerateInsights = async () => {
    setIsAnalyzing(true);
    const result = await analyzeHealthData(
      glucoseData,
      mealLogs[0] || null,
      insulinLogs[0] || null
    );
    setInsights(result);
    setIsAnalyzing(false);
  };

  const handleSaveLog = () => {
    const now = new Date().toISOString();
    
    if (logType === 'insulin') {
      if (!logFormData.units) return;
      const newLog: InsulinLog = {
        id: Date.now().toString(),
        timestamp: now,
        units: parseFloat(logFormData.units),
        type: logFormData.insulinType as InsulinType
      };
      setInsulinLogs([newLog, ...insulinLogs]);
    } else if (logType === 'meal') {
      if (!logFormData.foodName || !logFormData.carbs) return;
      const newLog: MealLog = {
        id: Date.now().toString(),
        timestamp: now,
        name: logFormData.foodName,
        carbs: parseFloat(logFormData.carbs)
      };
      setMealLogs([newLog, ...mealLogs]);
    }
    
    // Reset form and close
    setLogFormData({
      insulinType: InsulinType.Rapid,
      units: '',
      foodName: '',
      carbs: '',
      activityType: 'Running',
      duration: ''
    });
    setShowLogModal(false);
  };

  // --- Conditional Rendering for Onboarding ---
  if (!userProfile) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  // --- Screens ---

  const DashboardView = () => {
    const current = getCurrentReading();
    if (!current) return <div>Loading...</div>;

    return (
      <div className="space-y-4 pb-24 animate-fade-in">
        {/* Header */}
        <header className="flex justify-between items-center py-2">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Hello, {userProfile.name.split(' ')[0]}</h1>
            <p className="text-xs text-slate-500">Let's check your levels</p>
          </div>
          <button className="p-2 bg-white rounded-full shadow-sm relative border border-slate-100">
            <Bell size={18} className="text-slate-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
        </header>

        {/* Main Glucose Card */}
        <div className="bg-gradient-to-br from-teal-500 to-teal-700 rounded-2xl p-5 text-white shadow-lg shadow-teal-500/30">
          <div className="flex justify-between items-start mb-1">
            <span className="text-teal-100 font-medium text-xs">Now • {userProfile.sensorDevice}</span>
            <span className="px-2 py-0.5 bg-white/20 rounded-full text-[10px] font-semibold backdrop-blur-sm">
              In Range
            </span>
          </div>
          <div className="flex items-baseline space-x-2">
            <h2 className="text-5xl font-bold tracking-tight">{current.value}</h2>
            <div className="flex flex-col">
              <span className="text-sm opacity-80">mg/dL</span>
              <div className="bg-white/20 p-1 rounded-full mt-1 w-6 h-6 flex items-center justify-center backdrop-blur-md">
                {getTrendIcon(current.trend, 16)}
              </div>
            </div>
          </div>
          
          <div className="mt-4 flex justify-between items-center text-teal-100 text-xs">
            <div>
              <p className="opacity-70">Avg (24h)</p>
              <p className="font-semibold text-base">124</p>
            </div>
            <div>
              <p className="opacity-70">Time in Range</p>
              <p className="font-semibold text-base">86%</p>
            </div>
            <div>
              <p className="opacity-70">Active Insulin</p>
              <p className="font-semibold text-base">1.2u</p>
            </div>
          </div>
        </div>

        {/* Chart Snippet */}
        <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-2 px-1">
            <h3 className="font-bold text-sm text-slate-700">Trends (24h)</h3>
            <button onClick={() => setCurrentView('logging')} className="text-teal-600 text-xs font-medium flex items-center">
              Details <ChevronRight size={14} />
            </button>
          </div>
          <GlucoseChart data={glucoseData} height={160} />
        </div>

        {/* Quick Logs */}
        <div>
          <h3 className="font-bold text-sm text-slate-700 mb-2 px-1">Quick Log</h3>
          <div className="grid grid-cols-3 gap-3">
            <button 
              onClick={() => { setLogType('meal'); setShowLogModal(true); }}
              className="flex flex-col items-center justify-center bg-white p-3 rounded-xl shadow-sm border border-slate-100 active:scale-95 transition-transform hover:border-teal-100"
            >
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 mb-1">
                <Utensils size={20} />
              </div>
              <span className="text-[10px] font-semibold text-slate-600">Meal</span>
            </button>
            <button 
              onClick={() => { setLogType('insulin'); setShowLogModal(true); }}
              className="flex flex-col items-center justify-center bg-white p-3 rounded-xl shadow-sm border border-slate-100 active:scale-95 transition-transform hover:border-teal-100"
            >
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mb-1">
                <Syringe size={20} />
              </div>
              <span className="text-[10px] font-semibold text-slate-600">Insulin</span>
            </button>
            <button 
              onClick={() => { setLogType('exercise'); setShowLogModal(true); }}
              className="flex flex-col items-center justify-center bg-white p-3 rounded-xl shadow-sm border border-slate-100 active:scale-95 transition-transform hover:border-teal-100"
            >
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-1">
                <Activity size={20} />
              </div>
              <span className="text-[10px] font-semibold text-slate-600">Activity</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const HistoryView = () => {
    // Merge logs and sort by date descending
    const allLogs = [
      ...insulinLogs.map(l => ({ ...l, category: 'insulin', date: new Date(l.timestamp) })),
      ...mealLogs.map(l => ({ ...l, category: 'meal', date: new Date(l.timestamp) }))
    ].sort((a, b) => b.date.getTime() - a.date.getTime());

    const formatDate = (date: Date) => {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (date.toDateString() === today.toDateString()) return 'Today';
      if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    };

    let lastDateLabel = '';

    return (
      <div className="space-y-6 pb-24 animate-fade-in">
        <header className="flex justify-between items-center py-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">History</h1>
            <p className="text-sm text-slate-500">Recent meals and medication</p>
          </div>
          <div className="flex space-x-2">
             <button className="p-2 bg-white rounded-full shadow-sm text-slate-400 border border-slate-100">
               <Filter size={20} />
             </button>
             <button className="p-2 bg-white rounded-full shadow-sm text-slate-400 border border-slate-100">
               <Calendar size={20} />
             </button>
          </div>
        </header>

        <div className="space-y-2">
          {allLogs.length === 0 && (
            <div className="text-center py-12 text-slate-400 bg-white rounded-3xl border border-slate-100 border-dashed">
              <Activity size={48} className="mx-auto mb-4 opacity-20" />
              <p>No logs recorded yet.</p>
              <button 
                onClick={() => setShowLogModal(true)}
                className="mt-4 text-teal-600 font-semibold text-sm hover:underline"
              >
                Add your first entry
              </button>
            </div>
          )}

          {allLogs.map((log, idx) => {
            const dateLabel = formatDate(log.date);
            const showHeader = dateLabel !== lastDateLabel;
            lastDateLabel = dateLabel;

            const isMeal = log.category === 'meal';
            const mealLog = log as MealLog & { category: string };
            const insulinLog = log as InsulinLog & { category: string };

            return (
              <React.Fragment key={idx}>
                {showHeader && (
                  <div className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur-sm py-2 px-1">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {dateLabel}
                    </h3>
                  </div>
                )}
                
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isMeal ? 'bg-orange-100 text-orange-500' : 'bg-blue-100 text-blue-500'
                  }`}>
                    {isMeal ? <Utensils size={22} /> : <Syringe size={22} />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-slate-800 truncate pr-2">
                        {isMeal ? mealLog.name : `${insulinLog.type}`}
                      </h4>
                      <span className="text-xs font-medium text-slate-400 flex items-center whitespace-nowrap">
                        <Clock size={12} className="mr-1" />
                        {log.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center mt-1">
                      <p className="text-sm text-slate-500 truncate">
                        {isMeal ? 'Carbohydrates' : 'Dosage Units'}
                      </p>
                      <p className={`font-bold text-sm ${isMeal ? 'text-orange-600' : 'text-blue-600'}`}>
                        {isMeal ? `${mealLog.carbs}g` : `${insulinLog.units}u`}
                      </p>
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  };

  const InsightsView = () => {
    return (
      <div className="space-y-6 pb-24 animate-fade-in">
        <header className="py-4">
          <h1 className="text-2xl font-bold text-slate-800">AI Insights</h1>
          <p className="text-sm text-slate-500">Powered by Gemini</p>
        </header>

        <div className="bg-indigo-600 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg shadow-indigo-500/30">
          <div className="relative z-10">
            <h2 className="text-xl font-bold mb-2">Get personalized analysis</h2>
            <p className="text-indigo-100 text-sm mb-6 max-w-[80%]">
              Gemini analyzes your glucose trends, meals, and insulin to provide actionable tips.
            </p>
            <button 
              onClick={handleGenerateInsights}
              disabled={isAnalyzing}
              className="bg-white text-indigo-600 px-6 py-3 rounded-full font-bold text-sm hover:bg-indigo-50 transition-colors disabled:opacity-70 flex items-center shadow-sm"
            >
              {isAnalyzing ? 'Analyzing...' : 'Generate Insights'}
              {!isAnalyzing && <Brain size={16} className="ml-2" />}
            </button>
          </div>
          {/* Decorative circles */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500 rounded-full opacity-50"></div>
          <div className="absolute bottom-0 right-10 w-20 h-20 bg-indigo-400 rounded-full opacity-30"></div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {insights.length === 0 && !isAnalyzing && (
            <div className="text-center py-10 text-slate-400">
              <Brain size={48} className="mx-auto mb-4 opacity-20" />
              <p>Tap "Generate Insights" to start</p>
            </div>
          )}
          
          {isAnalyzing && (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white p-4 rounded-2xl shadow-sm animate-pulse border border-slate-100">
                  <div className="h-4 bg-slate-200 rounded w-1/3 mb-3"></div>
                  <div className="h-3 bg-slate-100 rounded w-full mb-2"></div>
                  <div className="h-3 bg-slate-100 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          )}

          {insights.map((insight, idx) => (
            <div key={idx} className={`bg-white p-5 rounded-2xl shadow-sm border-l-4 border border-slate-100 ${
              insight.type === 'warning' ? 'border-l-orange-500' :
              insight.type === 'success' ? 'border-l-green-500' : 'border-l-blue-500'
            }`}>
              <div className="flex items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 mb-1">{insight.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{insight.description}</p>
                </div>
                {insight.type === 'success' && <div className="text-green-500 bg-green-50 p-2 rounded-full"><TrendingUp size={20} /></div>}
                {insight.type === 'warning' && <div className="text-orange-500 bg-orange-50 p-2 rounded-full"><Activity size={20} /></div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const LogModal = () => (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center animate-fade-in">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 space-y-6 safe-bottom shadow-2xl">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold capitalize text-slate-900">Log {logType}</h2>
          <button onClick={() => setShowLogModal(false)} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">
            <Plus className="transform rotate-45 text-slate-500" />
          </button>
        </div>

        {logType === 'insulin' && (
           <div className="space-y-4">
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Insulin Type</label>
               <select 
                 value={logFormData.insulinType}
                 onChange={(e) => setLogFormData({...logFormData, insulinType: e.target.value as InsulinType})}
                 className="w-full p-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-teal-500 text-slate-900 font-medium"
               >
                 <option value={InsulinType.Rapid}>{InsulinType.Rapid}</option>
                 <option value={InsulinType.Long}>{InsulinType.Long}</option>
               </select>
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Units (u)</label>
               <input 
                 type="number" 
                 value={logFormData.units}
                 onChange={(e) => setLogFormData({...logFormData, units: e.target.value})}
                 className="w-full p-3 bg-slate-50 rounded-xl text-2xl font-bold text-center border-none focus:ring-2 focus:ring-teal-500 placeholder-slate-300 text-slate-900" 
                 placeholder="0" 
                 autoFocus
               />
             </div>
           </div>
        )}

        {logType === 'meal' && (
           <div className="space-y-4">
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Food Item</label>
               <input 
                 type="text" 
                 value={logFormData.foodName}
                 onChange={(e) => setLogFormData({...logFormData, foodName: e.target.value})}
                 className="w-full p-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-teal-500 text-slate-900" 
                 placeholder="e.g. Oatmeal & Berries" 
                 autoFocus
               />
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Total Carbs (g)</label>
               <input 
                 type="number" 
                 value={logFormData.carbs}
                 onChange={(e) => setLogFormData({...logFormData, carbs: e.target.value})}
                 className="w-full p-3 bg-slate-50 rounded-xl text-2xl font-bold text-center border-none focus:ring-2 focus:ring-teal-500 placeholder-slate-300 text-slate-900" 
                 placeholder="0" 
               />
             </div>
           </div>
        )}
        
        {logType === 'exercise' && (
           <div className="space-y-4">
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Activity</label>
               <select 
                 value={logFormData.activityType}
                 onChange={(e) => setLogFormData({...logFormData, activityType: e.target.value})}
                 className="w-full p-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-teal-500 text-slate-900"
               >
                 <option>Running</option>
                 <option>Walking</option>
                 <option>Cycling</option>
                 <option>Yoga</option>
                 <option>HIIT</option>
                 <option>Swimming</option>
               </select>
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Duration (min)</label>
               <input 
                 type="number" 
                 value={logFormData.duration}
                 onChange={(e) => setLogFormData({...logFormData, duration: e.target.value})}
                 className="w-full p-3 bg-slate-50 rounded-xl text-2xl font-bold text-center border-none focus:ring-2 focus:ring-teal-500 placeholder-slate-300 text-slate-900" 
                 placeholder="30" 
               />
             </div>
           </div>
        )}

        <button 
          onClick={handleSaveLog}
          className="w-full bg-teal-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-teal-700 transition-colors shadow-lg shadow-teal-600/20"
        >
          Save Entry
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col relative">
      {/* Main Content Area */}
      <main className="flex-1 w-full mx-auto safe-top p-4 pb-24">
        {currentView === 'dashboard' && <DashboardView />}
        {currentView === 'insights' && <InsightsView />}
        {currentView === 'logging' && <HistoryView />}
        {currentView === 'profile' && (
          <div className="space-y-6 animate-fade-in pb-24">
            <header className="py-4">
              <h1 className="text-2xl font-bold text-slate-800">Profile</h1>
            </header>
            
            <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-3xl p-6 text-white shadow-lg shadow-teal-500/20">
              <div className="flex items-center space-x-4">
                 <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-2xl backdrop-blur-sm border border-white/30">
                   {userProfile.name.charAt(0).toUpperCase()}
                 </div>
                 <div>
                   <h2 className="font-bold text-xl">{userProfile.name}</h2>
                   <p className="text-teal-100 text-sm opacity-90">{userProfile.diabetesType}</p>
                 </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                  <p className="opacity-70 text-xs">Insulin</p>
                  <p className="font-semibold">{userProfile.insulinBrand}</p>
                </div>
                <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                  <p className="opacity-70 text-xs">Sensor</p>
                  <p className="font-semibold">{userProfile.sensorDevice}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
              <h3 className="font-bold text-slate-800 mb-2">Medical Team</h3>
              
              <div className="flex items-start space-x-3 pb-4 border-b border-slate-50">
                <div className="bg-blue-50 p-2 rounded-lg text-blue-500">
                  <Building2 size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Hospital / Clinic</p>
                  <p className="font-medium text-slate-800">{userProfile.hospital}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-blue-50 p-2 rounded-lg text-blue-500">
                  <Stethoscope size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Primary Doctor</p>
                  <p className="font-medium text-slate-800">{userProfile.doctor}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
               {['Settings', 'Connected Devices', 'Help & Support'].map(item => (
                 <button key={item} className="w-full bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center text-slate-700 hover:bg-slate-50 transition-colors">
                   <span>{item}</span>
                   <ChevronRight size={16} className="text-slate-400" />
                 </button>
               ))}
               <button 
                 onClick={handleLogout}
                 className="w-full bg-red-50 p-4 rounded-xl shadow-sm border border-red-100 flex justify-between items-center text-red-600 mt-4 hover:bg-red-100 transition-colors"
               >
                 <span>Reset Profile & Log Out</span>
                 <LogOut size={16} />
               </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="sticky bottom-0 bg-white border-t border-slate-100 px-6 py-4 flex justify-between items-center z-40 safe-bottom shadow-[0_-4px_20px_rgba(0,0,0,0.02)] flex-shrink-0 w-full h-[80px]">
         <button 
           onClick={() => setCurrentView('dashboard')}
           className={`flex flex-col items-center space-y-1 transition-colors ${currentView === 'dashboard' ? 'text-teal-600' : 'text-slate-400'}`}
         >
           <Home size={24} />
           <span className="text-[10px] font-medium">Home</span>
         </button>
         
         <button 
           onClick={() => setCurrentView('logging')}
           className={`flex flex-col items-center space-y-1 transition-colors ${currentView === 'logging' ? 'text-teal-600' : 'text-slate-400'}`}
         >
           <Activity size={24} />
           <span className="text-[10px] font-medium">History</span>
         </button>

         {/* Floating Action Button (Visual fakeout using negative margin) */}
         <div className="relative -top-8">
           <button 
             onClick={() => { setLogType('meal'); setShowLogModal(true); }}
             className="w-14 h-14 bg-teal-600 rounded-full shadow-lg shadow-teal-600/40 flex items-center justify-center text-white hover:bg-teal-700 transition-transform active:scale-95 border-4 border-white"
           >
             <Plus size={28} />
           </button>
         </div>

         <button 
           onClick={() => setCurrentView('insights')}
           className={`flex flex-col items-center space-y-1 transition-colors ${currentView === 'insights' ? 'text-teal-600' : 'text-slate-400'}`}
         >
           <Brain size={24} />
           <span className="text-[10px] font-medium">Insights</span>
         </button>

         <button 
           onClick={() => setCurrentView('profile')}
           className={`flex flex-col items-center space-y-1 transition-colors ${currentView === 'profile' ? 'text-teal-600' : 'text-slate-400'}`}
         >
           <User size={24} />
           <span className="text-[10px] font-medium">Profile</span>
         </button>
      </nav>

      {showLogModal && <LogModal />}
    </div>
  );
}