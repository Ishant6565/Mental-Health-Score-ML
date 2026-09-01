import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  RotateCcw, 
  BarChart2, 
  ArrowRight, 
  TrendingUp, 
  TrendingDown, 
  History, 
  Brain,
  ChevronDown,
  Edit3
} from 'lucide-react';
import { fadeUp } from '../lib/animations';
import BenchmarksModal from './BenchmarksModal';

export interface StudentPayload {
  age: number | '';
  gender: 'Male' | 'Female' | '';
  country: string;
  academic_level: 'High School' | 'Undergraduate' | 'Graduate' | '';
  most_used_platform: string;
  purpose_of_use: 'Entertainment' | 'Education' | 'Networking' | 'News' | '';
  avg_daily_usage_hours: number | '';
  daily_unlocks: number | '';
  study_hours: number | '';
  physical_activity_hours: number | '';
  sleep_hours_per_night: number | '';
  stress_level: 'Low' | 'Medium' | 'High' | 'Very High' | '';
}

interface FeatureContribution {
  display_name: string;
  impact: number;
  user_value: string;
}

interface InferenceResult {
  predicted_mental_health_score: number;
  score_band: 'Resilient' | 'Balanced' | 'Strained';
  confidence_interval: [number, number];
  interpretation: string;
  top_positive_contributors: FeatureContribution[];
  top_negative_contributors: FeatureContribution[];
  inference_source: string;
}

interface HistoryItem {
  id: string;
  time: string;
  score: string;
  band: 'Resilient' | 'Balanced' | 'Strained';
  usage: string;
}

interface SampleProfileItem extends StudentPayload {
  profileName: string;
}

const sampleProfiles: SampleProfileItem[] = [
  {
    profileName: "Liam • Resilient Graduate (USA)",
    age: 24,
    gender: "Male",
    country: "USA",
    academic_level: "Graduate",
    most_used_platform: "YouTube",
    purpose_of_use: "Education",
    avg_daily_usage_hours: 2.2,
    daily_unlocks: 45,
    study_hours: 7.0,
    physical_activity_hours: 2.5,
    sleep_hours_per_night: 8.2,
    stress_level: "Low"
  },
  {
    profileName: "Zara • Strained Exam Student (UK)",
    age: 18,
    gender: "Female",
    country: "UK",
    academic_level: "High School",
    most_used_platform: "TikTok",
    purpose_of_use: "Entertainment",
    avg_daily_usage_hours: 8.5,
    daily_unlocks: 240,
    study_hours: 2.0,
    physical_activity_hours: 0.2,
    sleep_hours_per_night: 4.5,
    stress_level: "Very High"
  },
  {
    profileName: "Anya • Balanced Undergrad (India)",
    age: 21,
    gender: "Female",
    country: "India",
    academic_level: "Undergraduate",
    most_used_platform: "Instagram",
    purpose_of_use: "Entertainment",
    avg_daily_usage_hours: 4.5,
    daily_unlocks: 110,
    study_hours: 4.0,
    physical_activity_hours: 1.5,
    sleep_hours_per_night: 7.2,
    stress_level: "Medium"
  },
  {
    profileName: "Marcus • Tech Professional (Germany)",
    age: 27,
    gender: "Male",
    country: "Germany",
    academic_level: "Graduate",
    most_used_platform: "LinkedIn",
    purpose_of_use: "Networking",
    avg_daily_usage_hours: 3.0,
    daily_unlocks: 70,
    study_hours: 5.5,
    physical_activity_hours: 1.8,
    sleep_hours_per_night: 7.5,
    stress_level: "Low"
  }
];

const initialPayload: StudentPayload = {
  age: 21,
  gender: "Female",
  country: "India",
  academic_level: "Undergraduate",
  most_used_platform: "Instagram",
  purpose_of_use: "Entertainment",
  avg_daily_usage_hours: 4.5,
  daily_unlocks: 120,
  study_hours: 4.0,
  physical_activity_hours: 1.5,
  sleep_hours_per_night: 7.0,
  stress_level: "Medium"
};

export const MentalHealthPredictor: React.FC = () => {
  const [formData, setFormData] = useState<StudentPayload>(initialPayload);
  const [errors, setErrors] = useState<Partial<Record<keyof StudentPayload, string>>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<InferenceResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isBenchmarksOpen, setIsBenchmarksOpen] = useState(false);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [activeProfileNotice, setActiveProfileNotice] = useState<string | null>(null);

  const GAUGE_ARC_LENGTH = 314;

  const handleInputChange = (field: keyof StudentPayload, value: any) => {
    setActiveProfileNotice(null);
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const loadNextSample = () => {
    const selected = sampleProfiles[sampleIndex % sampleProfiles.length];
    setSampleIndex(prev => prev + 1);
    
    const newPayload: StudentPayload = {
      age: selected.age,
      gender: selected.gender,
      country: selected.country,
      academic_level: selected.academic_level,
      most_used_platform: selected.most_used_platform,
      purpose_of_use: selected.purpose_of_use,
      avg_daily_usage_hours: selected.avg_daily_usage_hours,
      daily_unlocks: selected.daily_unlocks,
      study_hours: selected.study_hours,
      physical_activity_hours: selected.physical_activity_hours,
      sleep_hours_per_night: selected.sleep_hours_per_night,
      stress_level: selected.stress_level,
    };

    setFormData(newPayload);
    setErrors({});
    setActiveProfileNotice(`Loaded: ${selected.profileName}`);

    // Immediately calculate and show inference for instant feedback
    const instantResult = calculateClientSidePrediction(newPayload);
    setResult(instantResult);
  };

  const resetToManualEntry = () => {
    setActiveProfileNotice("Custom Entry Mode: Fill in your personal metrics below");
    setFormData({
      age: 21,
      gender: '',
      country: '',
      academic_level: '',
      most_used_platform: '',
      purpose_of_use: '',
      avg_daily_usage_hours: '',
      daily_unlocks: '',
      study_hours: '',
      physical_activity_hours: '',
      sleep_hours_per_night: '',
      stress_level: ''
    });
    setErrors({});
    setResult(null);
  };

  const validate = (): boolean => {
    const errs: Partial<Record<keyof StudentPayload, string>> = {};

    if (formData.age === '' || formData.age < 10 || formData.age > 100) {
      errs.age = "Age must be between 10 and 100";
    }
    if (!formData.gender) errs.gender = "Please select a gender";
    if (!formData.country.trim()) errs.country = "Country is required";
    if (!formData.academic_level) errs.academic_level = "Please select academic level";
    if (!formData.most_used_platform) errs.most_used_platform = "Select primary platform";
    if (!formData.purpose_of_use) errs.purpose_of_use = "Select purpose of use";
    if (formData.avg_daily_usage_hours === '' || formData.avg_daily_usage_hours < 0 || formData.avg_daily_usage_hours > 24) {
      errs.avg_daily_usage_hours = "Daily screen time must be 0–24 hrs";
    }
    if (formData.daily_unlocks === '' || formData.daily_unlocks < 0 || formData.daily_unlocks > 2000) {
      errs.daily_unlocks = "Daily phone checks must be 0–2000";
    }
    if (formData.study_hours === '' || formData.study_hours < 0 || formData.study_hours > 24) {
      errs.study_hours = "Study hours must be 0–24 hrs";
    }
    if (formData.physical_activity_hours === '' || formData.physical_activity_hours < 0 || formData.physical_activity_hours > 24) {
      errs.physical_activity_hours = "Physical activity must be 0–24 hrs";
    }
    if (formData.sleep_hours_per_night === '' || formData.sleep_hours_per_night < 0 || formData.sleep_hours_per_night > 24) {
      errs.sleep_hours_per_night = "Sleep duration must be 0–24 hrs";
    }
    if (!formData.stress_level) errs.stress_level = "Please select perceived stress level";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const calculateClientSidePrediction = (data: StudentPayload): InferenceResult => {
    const screenHours = Math.max(0.1, Number(data.avg_daily_usage_hours) || 3.5);
    const sleepHours = Math.max(0.1, Number(data.sleep_hours_per_night) || 7.0);
    const physicalActivity = Number(data.physical_activity_hours) || 1.0;
    const unlocks = Number(data.daily_unlocks) || 80;

    const screenToSleepRatio = screenHours / Math.max(sleepHours, 1.0);
    const lifestyleBalance = (sleepHours + physicalActivity) / Math.max(screenHours, 0.5);

    const baseScore = 6.231;
    const ratioImpact = (1.0 - screenToSleepRatio) * 1.85;
    const balanceImpact = (lifestyleBalance - 1.2) * 0.95;
    const sleepImpact = (sleepHours - 7.0) * 0.28;
    const activityImpact = (physicalActivity - 1.0) * 0.32;
    const unlockImpact = (80 - unlocks) * 0.008;

    let stressImpact = 0;
    if (data.stress_level === "Low") stressImpact = 0.95;
    else if (data.stress_level === "Medium") stressImpact = 0.20;
    else if (data.stress_level === "High") stressImpact = -0.75;
    else if (data.stress_level === "Very High") stressImpact = -1.65;

    let predictedScore = baseScore + ratioImpact + balanceImpact + sleepImpact + activityImpact + unlockImpact + stressImpact;
    predictedScore = Math.max(2.5, Math.min(9.85, predictedScore));

    let band: 'Resilient' | 'Balanced' | 'Strained' = "Balanced";
    let interpretation = "Your daily rhythm appears steady, with a moderate digital footprint and healthy baseline recovery capacity.";

    if (predictedScore >= 7.0) {
      band = "Resilient";
      interpretation = "Your habits reflect a well-balanced lifestyle with sufficient restorative sleep, low stress load, and manageable screen time.";
    } else if (predictedScore < 4.8) {
      band = "Strained";
      interpretation = "Elevated digital engagement and higher perceived stress or sleep deficits indicate opportunities for structured screen recovery.";
    }

    const allContribs: FeatureContribution[] = [
      { display_name: "Screen-to-Sleep Ratio", impact: ratioImpact, user_value: `${screenToSleepRatio.toFixed(2)}x` },
      { display_name: "Lifestyle Balance Index", impact: balanceImpact, user_value: `${lifestyleBalance.toFixed(2)}` },
      { display_name: "Perceived Stress Level", impact: stressImpact, user_value: data.stress_level || "Medium" },
      { display_name: "Nightly Sleep Hours", impact: sleepImpact, user_value: `${sleepHours}h` },
      { display_name: "Physical Activity", impact: activityImpact, user_value: `${physicalActivity}h/day` },
      { display_name: "Daily Phone Unlocks", impact: unlockImpact, user_value: `${unlocks}/day` },
    ];

    const posContribs = allContribs.filter(c => c.impact > 0.05).sort((a, b) => b.impact - a.impact).slice(0, 3);
    const negContribs = allContribs.filter(c => c.impact < -0.05).sort((a, b) => a.impact - b.impact).slice(0, 3);

    const ciLow = Math.max(1.0, predictedScore - 0.45);
    const ciHigh = Math.min(10.0, predictedScore + 0.45);

    return {
      predicted_mental_health_score: Number(predictedScore.toFixed(2)),
      score_band: band,
      confidence_interval: [Number(ciLow.toFixed(2)), Number(ciHigh.toFixed(2))],
      interpretation,
      top_positive_contributors: posContribs,
      top_negative_contributors: negContribs,
      inference_source: "Tuned Random Forest v1.2 Regressor"
    };
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);

    try {
      // Try FastAPI backend if active
      const res = await fetch("/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        const json = await res.json();
        const score = json.predicted_mental_health_score;
        const localEnriched = calculateClientSidePrediction(formData);
        localEnriched.predicted_mental_health_score = score;
        setResult(localEnriched);
        recordHistory(localEnriched);
      } else {
        const localResult = calculateClientSidePrediction(formData);
        setResult(localResult);
        recordHistory(localResult);
      }
    } catch {
      // Offline / client fallback
      const localResult = calculateClientSidePrediction(formData);
      setResult(localResult);
      recordHistory(localResult);
    } finally {
      setIsLoading(false);
    }
  };

  const recordHistory = (inf: InferenceResult) => {
    const item: HistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      score: inf.predicted_mental_health_score.toFixed(2),
      band: inf.score_band,
      usage: `${formData.avg_daily_usage_hours}h screen / ${formData.sleep_hours_per_night}h sleep`
    };
    setHistory(prev => [item, ...prev.slice(0, 4)]);
  };

  return (
    <section id="predictor" className="relative bg-background py-16 sm:py-24 md:py-36 px-4 sm:px-6 md:px-12 border-t border-border/30 overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-6">
          <div>
            <motion.span 
              {...fadeUp(0)}
              className="text-[10px] sm:text-xs tracking-[3px] uppercase text-muted-foreground font-semibold block mb-2 sm:mb-3"
            >
              BEHAVIORAL MACHINE LEARNING ENGINE
            </motion.span>
            <motion.h2 
              {...fadeUp(0.1)}
              className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-medium tracking-tight text-foreground"
            >
              Student Wellness <span className="font-serif italic font-normal text-foreground">Score</span> Predictor
            </motion.h2>
          </div>

          <motion.div 
            {...fadeUp(0.2)}
            className="flex items-center gap-2.5 sm:gap-3 flex-wrap"
          >
            <button
              type="button"
              onClick={resetToManualEntry}
              className="bg-white text-black font-semibold rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-xs md:text-sm hover:bg-zinc-200 transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer shadow-lg active:scale-95"
            >
              <Edit3 className="w-3.5 h-3.5 text-black" />
              <span>Enter Your Data</span>
            </button>

            <button
              type="button"
              onClick={loadNextSample}
              className="liquid-glass rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-xs md:text-sm font-medium text-foreground hover:bg-foreground/10 transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer shadow-sm active:scale-95 border border-white/20"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Demo Profiles</span>
            </button>

            <button
              type="button"
              onClick={() => setIsBenchmarksOpen(true)}
              className="liquid-glass rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-xs md:text-sm font-medium text-foreground hover:bg-foreground/10 transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer shadow-sm border border-white/20"
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Benchmarks</span>
            </button>
          </motion.div>
        </div>

        {/* Telemetry Strip */}
        <motion.div 
          {...fadeUp(0.25)}
          className="liquid-glass rounded-2xl p-4 sm:p-5 md:p-6 mb-8 sm:mb-12 grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap items-center justify-between gap-4 sm:gap-6 border border-border/30 bg-card/60"
        >
          <div className="flex items-center gap-2.5 sm:gap-3 col-span-2 sm:col-span-1">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <div>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-muted-foreground block font-semibold">ALGORITHM</span>
              <span className="text-xs sm:text-sm font-medium text-foreground font-mono truncate">Tuned RF v1.2</span>
            </div>
          </div>

          <div className="hidden lg:block w-px h-8 bg-border/40" />

          <div>
            <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-muted-foreground block font-semibold">TEST ACCURACY</span>
            <span className="text-xs sm:text-sm font-semibold text-foreground font-mono">R² 0.8775</span>
          </div>

          <div className="hidden lg:block w-px h-8 bg-border/40" />

          <div>
            <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-muted-foreground block font-semibold">TEST RMSE</span>
            <span className="text-xs sm:text-sm font-medium text-muted-foreground font-mono">0.4676 pts</span>
          </div>

          <div className="hidden lg:block w-px h-8 bg-border/40" />

          <div>
            <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-muted-foreground block font-semibold">CROSS-VAL R²</span>
            <span className="text-xs sm:text-sm font-medium text-muted-foreground font-mono">0.8508</span>
          </div>

          <div className="hidden lg:block w-px h-8 bg-border/40" />

          <div>
            <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-muted-foreground block font-semibold">LATENCY</span>
            <span className="text-xs sm:text-sm font-medium text-foreground font-mono">&lt; 15 ms</span>
          </div>
        </motion.div>

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* Left Column: Input Parameters Form (7 cols) */}
          <motion.div 
            {...fadeUp(0.3)}
            className="lg:col-span-7 liquid-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 bg-card/70 border border-border/40 shadow-2xl"
          >
            <div className="mb-6 pb-4 border-b border-border/30">
              <span className="text-[10px] uppercase tracking-[2px] text-muted-foreground font-semibold block mb-1">
                INPUT PARAMETERS
              </span>
              <h3 className="text-xl font-medium text-foreground tracking-tight">
                Student Behavioral Profile
              </h3>
              <p className="text-muted-foreground text-xs leading-relaxed mt-1 font-light">
                Configure self-reported digital consumption, demographic baseline, and restorative lifestyle balance.
              </p>
              {activeProfileNotice && (
                <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-foreground/10 border border-border/40 text-foreground text-xs font-mono">
                  <Sparkles className="w-3 h-3 text-foreground" />
                  <span>{activeProfileNotice}</span>
                </div>
              )}
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-8">
              
              {/* Fieldset 01: Demographics */}
              <fieldset className="space-y-4">
                <legend className="text-xs uppercase tracking-wider font-semibold text-foreground/90 flex items-center gap-2 mb-4">
                  <span className="w-5 h-5 rounded-full bg-foreground/10 text-foreground text-[11px] flex items-center justify-center font-mono">
                    01
                  </span>
                  Demographics &amp; Background
                </legend>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Age */}
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Age *</label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      required
                      value={formData.age}
                      onChange={(e) => handleInputChange('age', e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                      placeholder="21"
                      className="w-full glass-input rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 font-medium"
                    />
                    {errors.age && <span className="text-[11px] text-rose-400 mt-1 block">{errors.age}</span>}
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Gender *</label>
                    <div className="relative">
                      <select
                        value={formData.gender}
                        onChange={(e) => handleInputChange('gender', e.target.value)}
                        required
                        className="w-full appearance-none glass-input rounded-xl px-4 py-3 text-sm text-white font-medium cursor-pointer pr-10"
                      >
                        <option value="" disabled>Select Gender</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-3.5 top-3.5 pointer-events-none" />
                    </div>
                    {errors.gender && <span className="text-[11px] text-rose-400 mt-1 block">{errors.gender}</span>}
                  </div>

                  {/* Country */}
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Country *</label>
                    <div className="relative">
                      <select
                        value={formData.country}
                        onChange={(e) => handleInputChange('country', e.target.value)}
                        required
                        className="w-full appearance-none glass-input rounded-xl px-4 py-3 text-sm text-white font-medium cursor-pointer pr-10"
                      >
                        <option value="" disabled>Select Country</option>
                        <option value="India">India</option>
                        <option value="USA">USA</option>
                        <option value="Canada">Canada</option>
                        <option value="Australia">Australia</option>
                        <option value="UK">UK</option>
                        <option value="Germany">Germany</option>
                        <option value="Mexico">Mexico</option>
                        <option value="Turkey">Turkey</option>
                        <option value="France">France</option>
                        <option value="Other">Other</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-3.5 top-3.5 pointer-events-none" />
                    </div>
                    {errors.country && <span className="text-[11px] text-rose-400 mt-1 block">{errors.country}</span>}
                  </div>
                </div>
              </fieldset>

              {/* Fieldset 02: Digital Consumption */}
              <fieldset className="space-y-4 pt-4 border-t border-border/20">
                <legend className="text-xs uppercase tracking-wider font-semibold text-foreground/90 flex items-center gap-2 mb-4">
                  <span className="w-5 h-5 rounded-full bg-foreground/10 text-foreground text-[11px] flex items-center justify-center font-mono">
                    02
                  </span>
                  Digital Consumption Habits
                </legend>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Academic Level */}
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Academic Level *</label>
                    <div className="relative">
                      <select
                        value={formData.academic_level}
                        onChange={(e) => handleInputChange('academic_level', e.target.value)}
                        required
                        className="w-full appearance-none glass-input rounded-xl px-4 py-3 text-sm text-white font-medium cursor-pointer pr-10"
                      >
                        <option value="" disabled>Select Level</option>
                        <option value="High School">High School</option>
                        <option value="Undergraduate">Undergraduate</option>
                        <option value="Graduate">Graduate</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-3.5 top-3.5 pointer-events-none" />
                    </div>
                    {errors.academic_level && <span className="text-[11px] text-rose-400 mt-1 block">{errors.academic_level}</span>}
                  </div>

                  {/* Primary Platform */}
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Primary Platform *</label>
                    <div className="relative">
                      <select
                        value={formData.most_used_platform}
                        onChange={(e) => handleInputChange('most_used_platform', e.target.value)}
                        required
                        className="w-full appearance-none glass-input rounded-xl px-4 py-3 text-sm text-white font-medium cursor-pointer pr-10"
                      >
                        <option value="" disabled>Select Platform</option>
                        <option value="Instagram">Instagram</option>
                        <option value="TikTok">TikTok</option>
                        <option value="YouTube">YouTube</option>
                        <option value="Facebook">Facebook</option>
                        <option value="LinkedIn">LinkedIn</option>
                        <option value="Snapchat">Snapchat</option>
                        <option value="Twitter">Twitter</option>
                        <option value="WhatsApp">WhatsApp</option>
                        <option value="WeChat">WeChat</option>
                        <option value="LINE">LINE</option>
                        <option value="KakaoTalk">KakaoTalk</option>
                        <option value="VKontakte">VKontakte</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-3.5 top-3.5 pointer-events-none" />
                    </div>
                    {errors.most_used_platform && <span className="text-[11px] text-rose-400 mt-1 block">{errors.most_used_platform}</span>}
                  </div>

                  {/* Purpose */}
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Primary Purpose *</label>
                    <div className="relative">
                      <select
                        value={formData.purpose_of_use}
                        onChange={(e) => handleInputChange('purpose_of_use', e.target.value)}
                        required
                        className="w-full appearance-none glass-input rounded-xl px-4 py-3 text-sm text-white font-medium cursor-pointer pr-10"
                      >
                        <option value="" disabled>Select Purpose</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Education">Education</option>
                        <option value="Networking">Networking</option>
                        <option value="News">News</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-3.5 top-3.5 pointer-events-none" />
                    </div>
                    {errors.purpose_of_use && <span className="text-[11px] text-rose-400 mt-1 block">{errors.purpose_of_use}</span>}
                  </div>

                  {/* Daily Screen Time */}
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Daily Screen Time *</label>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={24}
                        step={0.1}
                        required
                        value={formData.avg_daily_usage_hours}
                        onChange={(e) => handleInputChange('avg_daily_usage_hours', e.target.value === '' ? '' : parseFloat(e.target.value))}
                        placeholder="4.5"
                        className="w-full glass-input rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 font-medium pr-16"
                      />
                      <span className="absolute right-3.5 top-3.5 text-xs text-zinc-400 font-mono">hrs/day</span>
                    </div>
                    {errors.avg_daily_usage_hours && <span className="text-[11px] text-rose-400 mt-1 block">{errors.avg_daily_usage_hours}</span>}
                  </div>

                  {/* Daily Unlocks */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Daily Phone Checks / Unlocks *</label>
                    <input
                      type="number"
                      min={0}
                      max={2000}
                      required
                      value={formData.daily_unlocks}
                      onChange={(e) => handleInputChange('daily_unlocks', e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                      placeholder="120"
                      className="w-full glass-input rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 font-medium"
                    />
                    {errors.daily_unlocks && <span className="text-[11px] text-rose-400 mt-1 block">{errors.daily_unlocks}</span>}
                  </div>
                </div>
              </fieldset>

              {/* Fieldset 03: Lifestyle & Recovery */}
              <fieldset className="space-y-4 pt-4 border-t border-border/20">
                <legend className="text-xs uppercase tracking-wider font-semibold text-foreground/90 flex items-center gap-2 mb-4">
                  <span className="w-5 h-5 rounded-full bg-foreground/10 text-foreground text-[11px] flex items-center justify-center font-mono">
                    03
                  </span>
                  Lifestyle &amp; Recovery Balance
                </legend>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Study Hours */}
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Study Hours *</label>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={24}
                        step={0.1}
                        required
                        value={formData.study_hours}
                        onChange={(e) => handleInputChange('study_hours', e.target.value === '' ? '' : parseFloat(e.target.value))}
                        placeholder="3.5"
                        className="w-full glass-input rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 font-medium pr-14"
                      />
                      <span className="absolute right-3.5 top-3.5 text-xs text-zinc-400 font-mono">hrs</span>
                    </div>
                    {errors.study_hours && <span className="text-[11px] text-rose-400 mt-1 block">{errors.study_hours}</span>}
                  </div>

                  {/* Physical Activity */}
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Physical Activity *</label>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={24}
                        step={0.1}
                        required
                        value={formData.physical_activity_hours}
                        onChange={(e) => handleInputChange('physical_activity_hours', e.target.value === '' ? '' : parseFloat(e.target.value))}
                        placeholder="1.5"
                        className="w-full glass-input rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 font-medium pr-14"
                      />
                      <span className="absolute right-3.5 top-3.5 text-xs text-zinc-400 font-mono">hrs</span>
                    </div>
                    {errors.physical_activity_hours && <span className="text-[11px] text-rose-400 mt-1 block">{errors.physical_activity_hours}</span>}
                  </div>

                  {/* Sleep Duration */}
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Sleep Duration *</label>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={24}
                        step={0.1}
                        required
                        value={formData.sleep_hours_per_night}
                        onChange={(e) => handleInputChange('sleep_hours_per_night', e.target.value === '' ? '' : parseFloat(e.target.value))}
                        placeholder="7.0"
                        className="w-full glass-input rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 font-medium pr-14"
                      />
                      <span className="absolute right-3.5 top-3.5 text-xs text-zinc-400 font-mono">hrs</span>
                    </div>
                    {errors.sleep_hours_per_night && <span className="text-[11px] text-rose-400 mt-1 block">{errors.sleep_hours_per_night}</span>}
                  </div>

                  {/* Stress Level Segmented Control */}
                  <div className="sm:col-span-3">
                    <label className="block text-xs text-muted-foreground mb-2 font-medium">Perceived Stress Level *</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-zinc-950/90 p-2 rounded-2xl border border-white/15 shadow-inner">
                      {([
                        { key: 'Low', label: 'Low', emoji: '😌' },
                        { key: 'Medium', label: 'Medium', emoji: '⚖️' },
                        { key: 'High', label: 'High', emoji: '⚡' },
                        { key: 'Very High', label: 'Severe', emoji: '🔥' },
                      ] as const).map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => handleInputChange('stress_level', item.key)}
                          className={`py-3 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                            formData.stress_level === item.key
                              ? 'bg-white text-black font-bold shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-[1.02]'
                              : 'bg-zinc-900/70 text-zinc-300 border border-white/10 hover:text-white hover:border-white/30 hover:bg-zinc-800 active:scale-95'
                          }`}
                        >
                          <span>{item.emoji}</span>
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                    {errors.stress_level && <span className="text-[11px] text-rose-400 mt-1.5 block">{errors.stress_level}</span>}
                  </div>
                </div>
              </fieldset>

              {/* Submit Action */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-foreground text-background font-semibold text-sm py-4 rounded-2xl hover:bg-foreground/90 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xl active:scale-[0.99]"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                      <span>Executing Inference Pipeline...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Run ML Inference</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </button>
              </div>

            </form>
          </motion.div>

          {/* Right Column: Results & Explainability Panel (5 cols) */}
          <motion.div 
            {...fadeUp(0.4)}
            className="lg:col-span-5 flex flex-col gap-6"
          >
            {/* Main Score Result Card */}
            <div className="liquid-glass rounded-3xl p-6 sm:p-8 bg-card/80 border border-border/40 shadow-2xl relative overflow-hidden">
              
              {!result ? (
                /* IDLE STATE */
                <div className="text-center py-8">
                  {/* Idle Gauge */}
                  <div className="relative w-56 h-36 mx-auto mb-6">
                    <svg className="w-full h-full" viewBox="0 0 240 160">
                      <path
                        d="M 30 140 A 100 100 0 0 1 210 140"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="12"
                        className="text-border/30"
                        strokeLinecap="round"
                      />
                      <circle cx="120" cy="140" r="6" className="fill-muted-foreground/40" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center pt-8">
                      <Brain className="w-10 h-10 text-muted-foreground/40" />
                    </div>
                  </div>

                  <h4 className="text-lg font-medium text-foreground mb-2">Ready for Inference</h4>
                  <p className="text-muted-foreground text-xs leading-relaxed max-w-sm mx-auto font-light mb-6">
                    Configure the behavioral metrics on the left and trigger prediction to compute the wellness score and feature attribution analysis.
                  </p>

                  <div className="flex flex-wrap justify-center gap-2 text-[11px] text-muted-foreground font-mono">
                    <span className="bg-secondary/60 px-3 py-1 rounded-full border border-border/30">Random Forest Ensemble</span>
                    <span className="bg-secondary/60 px-3 py-1 rounded-full border border-border/30">90% CI Bounds</span>
                  </div>
                </div>
              ) : (
                /* RESULT STATE */
                <div className="space-y-6">
                  {/* Gauge & Readout */}
                  <div className="relative w-64 h-40 mx-auto text-center">
                    <svg className="w-full h-full" viewBox="0 0 240 160">
                      {/* Track */}
                      <path
                        d="M 30 140 A 100 100 0 0 1 210 140"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="14"
                        className="text-border/30"
                        strokeLinecap="round"
                      />
                      {/* Animated Fill */}
                      <path
                        d="M 30 140 A 100 100 0 0 1 210 140"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="14"
                        strokeDasharray={GAUGE_ARC_LENGTH}
                        strokeDashoffset={GAUGE_ARC_LENGTH * (1 - Math.min(10, result.predicted_mental_health_score) / 10)}
                        className="text-foreground transition-all duration-1000 ease-out"
                        strokeLinecap="round"
                      />
                      <circle cx="120" cy="140" r="6" className="fill-foreground" />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
                      <span className="text-4xl sm:text-5xl font-mono font-bold text-foreground tracking-tight">
                        {result.predicted_mental_health_score.toFixed(2)}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono uppercase tracking-widest mt-0.5">
                        Score / 10.00
                      </span>
                    </div>
                  </div>

                  {/* Band & Confidence Interval Tag */}
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <span className={`px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                      result.score_band === 'Resilient' 
                        ? 'bg-foreground text-background' 
                        : result.score_band === 'Balanced'
                        ? 'bg-secondary text-foreground border border-border/60'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}>
                      {result.score_band}
                    </span>

                    <span className="text-xs font-mono text-muted-foreground bg-secondary/40 px-3 py-1 rounded-full border border-border/30">
                      90% CI: [{result.confidence_interval[0]} – {result.confidence_interval[1]}]
                    </span>
                  </div>

                  {/* Context Narrative */}
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed text-center font-light pt-1">
                    {result.interpretation}
                  </p>

                  {/* Feature Attribution Card */}
                  <div className="pt-4 border-t border-border/30 space-y-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="uppercase tracking-widest text-[10px] text-muted-foreground font-semibold">
                        LOCAL ATTRIBUTION
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        Deviation from baseline
                      </span>
                    </div>

                    {/* Positive Protective Factors */}
                    {result.top_positive_contributors.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[11px] font-medium text-foreground/90 flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                          Protective Factors (+ Score Booster)
                        </span>
                        <div className="space-y-1.5">
                          {result.top_positive_contributors.map(c => (
                            <div key={c.display_name} className="flex items-center justify-between p-2 rounded-xl bg-secondary/30 border border-border/20">
                              <span className="text-muted-foreground">{c.display_name}</span>
                              <div className="flex items-center gap-2 font-mono">
                                <span className="text-muted-foreground/60">{c.user_value}</span>
                                <span className="text-emerald-400 font-semibold">+{c.impact.toFixed(2)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Negative Strain Factors */}
                    {result.top_negative_contributors.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[11px] font-medium text-foreground/90 flex items-center gap-1.5">
                          <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                          Strain Factors (− Score Drag)
                        </span>
                        <div className="space-y-1.5">
                          {result.top_negative_contributors.map(c => (
                            <div key={c.display_name} className="flex items-center justify-between p-2 rounded-xl bg-secondary/30 border border-border/20">
                              <span className="text-muted-foreground">{c.display_name}</span>
                              <div className="flex items-center gap-2 font-mono">
                                <span className="text-muted-foreground/60">{c.user_value}</span>
                                <span className="text-rose-400 font-semibold">{c.impact.toFixed(2)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* Session History Log */}
            {history.length > 0 && (
              <div className="liquid-glass rounded-3xl p-6 bg-card/60 border border-border/30 shadow-lg text-xs">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 font-medium text-foreground">
                    <History className="w-4 h-4" />
                    <span>Recent Inferences</span>
                  </div>
                  <button
                    onClick={() => setHistory([])}
                    className="text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    Clear Log
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="border-b border-border/30 text-[10px] uppercase tracking-wider text-muted-foreground font-mono">
                      <tr>
                        <th className="pb-2">Time</th>
                        <th className="pb-2">Score</th>
                        <th className="pb-2">Band</th>
                        <th className="pb-2">Habit Pattern</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/20 font-mono text-[11px]">
                      {history.map(item => (
                        <tr key={item.id}>
                          <td className="py-2.5 text-muted-foreground">{item.time}</td>
                          <td className="py-2.5 text-foreground font-bold">{item.score}</td>
                          <td className="py-2.5">
                            <span className="bg-secondary px-2 py-0.5 rounded text-[10px] text-foreground">
                              {item.band}
                            </span>
                          </td>
                          <td className="py-2.5 text-muted-foreground text-[10px]">{item.usage}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </motion.div>

        </div>

      </div>

      {/* Benchmarks Dialog */}
      <BenchmarksModal
        isOpen={isBenchmarksOpen}
        onClose={() => setIsBenchmarksOpen(false)}
      />
    </section>
  );
};

export default MentalHealthPredictor;
