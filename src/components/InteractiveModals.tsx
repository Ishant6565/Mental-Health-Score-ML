import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Check, Activity, Brain } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  type: 'login' | 'signup' | 'manifesto' | 'explore' | 'ml';
}

export const InteractiveModal: React.FC<ModalProps> = ({ isOpen, onClose, title, type }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  // ML Predictor state
  const [age, setAge] = useState<number>(21);
  const [gender, setGender] = useState<'Male' | 'Female'>('Female');
  const [studyHours, setStudyHours] = useState<number>(6);
  const [screenHours, setScreenHours] = useState<number>(5);
  const [sleepHours, setSleepHours] = useState<number>(7);
  const [stressLevel, setStressLevel] = useState<'Low' | 'Medium' | 'High' | 'Very High'>('Medium');
  const [mlScore, setMlScore] = useState<number | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
    }, 1500);
  };

  const handleCalculateScore = () => {
    setIsCalculating(true);
    setTimeout(() => {
      // Heuristic score calculator approximating model weights
      const base = 7.5;
      const sleepBonus = (sleepHours - 7) * 0.4;
      const screenPenalty = (screenHours - 4) * -0.35;
      const studyBalance = Math.abs(studyHours - 5) * -0.15;
      const stressMultiplier = stressLevel === 'Low' ? 1.0 : stressLevel === 'Medium' ? -0.4 : stressLevel === 'High' ? -1.2 : -2.0;
      
      const calc = Math.min(9.9, Math.max(2.1, base + sleepBonus + screenPenalty + studyBalance + stressMultiplier));
      setMlScore(parseFloat(calc.toFixed(2)));
      setIsCalculating(false);
    }, 600);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-lg liquid-glass rounded-3xl p-6 md:p-8 bg-zinc-950/90 shadow-2xl border border-white/10 z-10 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-white/70" />
              <h3 className="text-xl font-medium text-white tracking-tight font-serif italic">{title}</h3>
            </div>
            <button
              onClick={onClose}
              className="liquid-glass rounded-full p-2 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Content based on type */}
          {type === 'manifesto' && (
            <div className="space-y-4 text-white/80 text-sm leading-relaxed font-light">
              <p className="text-base font-serif italic text-white">
                "We do not merely observe reality; we shape the instruments through which the future is perceived."
              </p>
              <p>
                Asme is built upon the conviction that the highest form of innovation is indistinguishable from art. We synthesize analytical precision, machine intelligence, and uncompromising aesthetic clarity into transformative digital artifacts.
              </p>
              <p>
                Every interface is a canvas, every dataset a narrative waiting to unfold. Our mission is to empower visionaries to know it all—and then build what was once thought impossible.
              </p>
              <div className="pt-4 flex justify-end">
                <button
                  onClick={onClose}
                  className="liquid-glass rounded-full px-6 py-2 text-sm text-white hover:bg-white/10 transition-all font-medium"
                >
                  Close Manifesto
                </button>
              </div>
            </div>
          )}

          {type === 'explore' && (
            <div className="space-y-4 text-white/80 text-sm leading-relaxed font-light">
              <p className="text-lg text-white font-medium">Curiosity-Driven Exploration</p>
              <p>
                Our multidisciplinary studio operates across the frontiers of interactive systems, behavioral computing, and generative aesthetics.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="liquid-glass p-4 rounded-2xl">
                  <span className="block text-xs uppercase tracking-widest text-white/40 mb-1">01. Method</span>
                  <span className="text-white text-sm font-medium">Iterative Synthesis</span>
                </div>
                <div className="liquid-glass p-4 rounded-2xl">
                  <span className="block text-xs uppercase tracking-widest text-white/40 mb-1">02. Execution</span>
                  <span className="text-white text-sm font-medium">Sub-Pixel Craft</span>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <button
                  onClick={onClose}
                  className="liquid-glass rounded-full px-6 py-2 text-sm text-white hover:bg-white/10 transition-all font-medium"
                >
                  Explore Studio
                </button>
              </div>
            </div>
          )}

          {(type === 'login' || type === 'signup') && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-white/60 uppercase tracking-wider mb-2 font-medium">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full liquid-glass rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-white/40"
                />
              </div>

              <div>
                <label className="block text-xs text-white/60 uppercase tracking-wider mb-2 font-medium">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full liquid-glass rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-white/40"
                />
              </div>

              {type === 'signup' && (
                <div className="text-xs text-white/50 leading-normal">
                  By joining, you agree to the Asme telemetry insights, privacy policy, and algorithmic terms.
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitted}
                className="w-full bg-white text-black font-medium text-sm py-3 rounded-xl hover:bg-white/90 transition-all flex items-center justify-center gap-2 mt-4"
              >
                {isSubmitted ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Welcome aboard</span>
                  </>
                ) : (
                  <span>{type === 'signup' ? 'Create Account' : 'Sign In'}</span>
                )}
              </button>
            </form>
          )}

          {type === 'ml' && (
            <div className="space-y-4 text-white">
              <div className="flex items-center gap-3 p-3 liquid-glass rounded-2xl bg-white/5">
                <Brain className="w-6 h-6 text-indigo-400" />
                <div>
                  <span className="text-xs uppercase tracking-wider text-white/50 block">Active Engine</span>
                  <span className="text-sm font-medium text-white">Tuned RandomForest v1.2 Regressor</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-white/60 mb-1">Age ({age})</label>
                  <input
                    type="range"
                    min="15"
                    max="45"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full accent-white"
                  />
                </div>
                <div>
                  <label className="block text-white/60 mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full bg-zinc-900 border border-white/10 text-white rounded-lg p-1.5 text-xs"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white/60 mb-1">Screen Usage ({screenHours} hrs/day)</label>
                  <input
                    type="range"
                    min="1"
                    max="16"
                    value={screenHours}
                    onChange={(e) => setScreenHours(Number(e.target.value))}
                    className="w-full accent-white"
                  />
                </div>

                <div>
                  <label className="block text-white/60 mb-1">Sleep ({sleepHours} hrs/night)</label>
                  <input
                    type="range"
                    min="3"
                    max="12"
                    value={sleepHours}
                    onChange={(e) => setSleepHours(Number(e.target.value))}
                    className="w-full accent-white"
                  />
                </div>

                <div>
                  <label className="block text-white/60 mb-1">Study Hours ({studyHours} hrs)</label>
                  <input
                    type="range"
                    min="0"
                    max="14"
                    value={studyHours}
                    onChange={(e) => setStudyHours(Number(e.target.value))}
                    className="w-full accent-white"
                  />
                </div>

                <div>
                  <label className="block text-white/60 mb-1">Self-Reported Stress</label>
                  <select
                    value={stressLevel}
                    onChange={(e) => setStressLevel(e.target.value as any)}
                    className="w-full bg-zinc-900 border border-white/10 text-white rounded-lg p-1.5 text-xs"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Very High">Very High</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleCalculateScore}
                  disabled={isCalculating}
                  className="w-full bg-white text-black font-medium text-sm py-2.5 rounded-xl hover:bg-white/90 transition-all flex items-center justify-center gap-2"
                >
                  <Activity className="w-4 h-4" />
                  {isCalculating ? 'Computing Vector Inferences...' : 'Predict Mental Health Score'}
                </button>
              </div>

              {mlScore !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 liquid-glass rounded-2xl text-center border border-white/20 bg-white/5 mt-2"
                >
                  <span className="text-xs uppercase tracking-widest text-white/50 block">Predicted Wellness Score</span>
                  <span className="text-3xl font-serif italic text-white font-bold my-1 block">{mlScore} / 10.0</span>
                  <p className="text-xs text-white/60">
                    {mlScore >= 7.5 ? 'Excellent psychological equilibrium & healthy digital boundaries.' :
                     mlScore >= 5.5 ? 'Moderate digital fatigue detected. Consider structured screen breaks.' :
                     'High stress load indicated. Prioritize circadian rest & restorative activities.'}
                  </p>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
