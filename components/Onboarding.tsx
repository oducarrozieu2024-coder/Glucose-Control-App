import React, { useState } from 'react';
import { UserProfile } from '../types';
import { ChevronRight, Check, Shield, Activity, Stethoscope, Syringe, Smartphone } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const DIABETES_TYPES = ['Type 1', 'Type 2', 'Gestational', 'LADA', 'MODY', 'Other'];
const INSULIN_BRANDS = ['Humalog', 'Novolog', 'Lantus', 'Tresiba', 'Levemir', 'Fiasp', 'Lyumjev', 'Apidra', 'Toujeo', 'Basaglar', 'Other/Multiple'];
const SENSOR_DEVICES = ['Dexcom G6', 'Dexcom G7', 'Freestyle Libre 2', 'Freestyle Libre 3', 'Medtronic Guardian', 'Eversense', 'Other'];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    agreedToTerms: false,
    diabetesType: 'Type 1',
    insulinBrand: 'Humalog',
    sensorDevice: 'Dexcom G6',
    hospital: '',
    doctor: ''
  });

  const handleNext = () => {
    setStep(prev => prev + 1);
  };

  const handleComplete = () => {
    const profile: UserProfile = {
      ...formData,
      onboardingCompleted: true
    };
    onComplete(profile);
  };

  return (
    <div className="h-[100dvh] w-full bg-white flex flex-col safe-top safe-bottom overflow-hidden">
        {/* Progress Bar */}
        <div className="w-full h-1 flex-none bg-slate-100">
          <div 
            className="h-full bg-teal-600 transition-all duration-500 ease-out"
            style={{ width: `${(step / 3) * 100}%` }}
          ></div>
        </div>

        {/* Main Container - Flex Col to distribute space */}
        <div className="flex-1 flex flex-col px-6 py-4 w-full mx-auto justify-between">
          
          {/* Top Spacer for vertical centering */}
          <div className="flex-none h-4 md:h-10"></div>

          {/* Header Section */}
          <div className="text-center flex-none">
            <div className="w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-3 text-teal-600 shadow-sm">
              <Activity size={24} />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {step === 1 && "Welcome to GlucoSense"}
              {step === 2 && "Your Health Profile"}
              {step === 3 && "Care Team"}
            </h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">
              {step === 1 && "Let's get you set up."}
              {step === 2 && "Help us personalize your app."}
              {step === 3 && "Keep medical info handy."}
            </p>
          </div>

          {/* Middle Spacer */}
          <div className="flex-none h-4 md:h-8"></div>

          {/* Form Content - This takes the middle space */}
          <div className="flex-none space-y-3 w-full max-w-sm mx-auto">
            
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-3 animate-fade-in">
                <div>
                  <label className="block text-xs font-bold text-slate-900 mb-1 uppercase tracking-wide opacity-70">Your Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full p-3 bg-slate-50 text-slate-900 placeholder-slate-400 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:bg-white outline-none font-medium text-base transition-all"
                    placeholder="Enter your name"
                    autoFocus
                  />
                </div>

                <div 
                  className="flex items-start p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer active:bg-slate-100 transition-colors" 
                  onClick={() => setFormData({...formData, agreedToTerms: !formData.agreedToTerms})}
                >
                  <div className="flex items-center h-5 mt-0.5">
                    <input
                      id="terms"
                      type="checkbox"
                      checked={formData.agreedToTerms}
                      onChange={(e) => setFormData({...formData, agreedToTerms: e.target.checked})}
                      className="w-4 h-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500 accent-teal-600"
                    />
                  </div>
                  <div className="ml-3">
                    <label htmlFor="terms" className="font-bold text-sm text-slate-900 block cursor-pointer">Accept Terms & Conditions</label>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Health Details */}
            {step === 2 && (
              <div className="space-y-3 animate-fade-in">
                <div>
                  <label className="block text-xs font-bold text-slate-900 mb-1 flex items-center uppercase tracking-wide opacity-70">
                    Diabetes Type
                  </label>
                  <div className="relative">
                    <select
                      value={formData.diabetesType}
                      onChange={(e) => setFormData({...formData, diabetesType: e.target.value})}
                      className="w-full p-3 bg-slate-50 text-slate-900 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:bg-white outline-none appearance-none font-medium text-base transition-all"
                    >
                      {DIABETES_TYPES.map(t => <option key={t} value={t} className="text-slate-900">{t}</option>)}
                    </select>
                    <ChevronRight className="absolute right-4 top-1/2 transform -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" size={20} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-900 mb-1 flex items-center uppercase tracking-wide opacity-70">
                    Primary Insulin
                  </label>
                  <div className="relative">
                    <select
                      value={formData.insulinBrand}
                      onChange={(e) => setFormData({...formData, insulinBrand: e.target.value})}
                      className="w-full p-3 bg-slate-50 text-slate-900 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:bg-white outline-none appearance-none font-medium text-base transition-all"
                    >
                      {INSULIN_BRANDS.map(t => <option key={t} value={t} className="text-slate-900">{t}</option>)}
                    </select>
                    <ChevronRight className="absolute right-4 top-1/2 transform -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" size={20} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-900 mb-1 flex items-center uppercase tracking-wide opacity-70">
                    Sensor / Device
                  </label>
                  <div className="relative">
                    <select
                      value={formData.sensorDevice}
                      onChange={(e) => setFormData({...formData, sensorDevice: e.target.value})}
                      className="w-full p-3 bg-slate-50 text-slate-900 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:bg-white outline-none appearance-none font-medium text-base transition-all"
                    >
                      {SENSOR_DEVICES.map(t => <option key={t} value={t} className="text-slate-900">{t}</option>)}
                    </select>
                    <ChevronRight className="absolute right-4 top-1/2 transform -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" size={20} />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Care Team */}
            {step === 3 && (
              <div className="space-y-3 animate-fade-in">
                <div>
                  <label className="block text-xs font-bold text-slate-900 mb-1 flex items-center uppercase tracking-wide opacity-70">
                     Hospital / Clinic
                  </label>
                  <input
                    type="text"
                    value={formData.hospital}
                    onChange={(e) => setFormData({...formData, hospital: e.target.value})}
                    className="w-full p-3 bg-slate-50 text-slate-900 placeholder-slate-400 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:bg-white outline-none font-medium text-base transition-all"
                    placeholder="e.g. City General"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-900 mb-1 flex items-center uppercase tracking-wide opacity-70">
                     Doctor's Name
                  </label>
                  <input
                    type="text"
                    value={formData.doctor}
                    onChange={(e) => setFormData({...formData, doctor: e.target.value})}
                    className="w-full p-3 bg-slate-50 text-slate-900 placeholder-slate-400 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:bg-white outline-none font-medium text-base transition-all"
                    placeholder="e.g. Dr. Smith"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Bottom Spacer */}
          <div className="flex-1"></div>

          {/* Action Button */}
          <div className="flex-none pb-6 pt-2">
            {step === 1 && (
               <button
               onClick={handleNext}
               disabled={!formData.name || !formData.agreedToTerms}
               className="w-full bg-teal-600 text-white py-3.5 rounded-xl font-bold text-base hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-teal-600/20 active:scale-95 transform"
             >
               Get Started <ChevronRight className="ml-2" size={18} />
             </button>
            )}
            {step === 2 && (
              <button
                onClick={handleNext}
                className="w-full bg-teal-600 text-white py-3.5 rounded-xl font-bold text-base hover:bg-teal-700 transition-colors flex items-center justify-center shadow-lg shadow-teal-600/20 active:scale-95 transform"
              >
                Next Step <ChevronRight className="ml-2" size={18} />
              </button>
            )}
            {step === 3 && (
              <button
                onClick={handleComplete}
                disabled={!formData.hospital || !formData.doctor}
                className="w-full bg-teal-600 text-white py-3.5 rounded-xl font-bold text-base hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-teal-600/20 active:scale-95 transform"
              >
                Complete Setup <Check className="ml-2" size={18} />
              </button>
            )}
          </div>
        </div>
    </div>
  );
};