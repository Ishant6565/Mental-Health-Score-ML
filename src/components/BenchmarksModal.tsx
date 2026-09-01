import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, BarChart3, CheckCircle2, Cpu } from 'lucide-react';

interface BenchmarksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface BenchmarkRow {
  model: string;
  isWinner?: boolean;
  testR2: string;
  testRmse: string;
  testMae: string;
  cvScore: string;
}

const benchmarkData: BenchmarkRow[] = [
  {
    model: "Random Forest (Tuned v1.2)",
    isWinner: true,
    testR2: "0.8775",
    testRmse: "0.4676",
    testMae: "0.3496",
    cvScore: "0.8508 ± 0.009",
  },
  {
    model: "Random Forest (Default)",
    testR2: "0.8595",
    testRmse: "0.5008",
    testMae: "0.3852",
    cvScore: "0.8357 ± 0.009",
  },
  {
    model: "XGBoost Regressor",
    testR2: "0.8293",
    testRmse: "0.5520",
    testMae: "0.4295",
    cvScore: "0.8076 ± 0.011",
  },
  {
    model: "Gradient Boosting",
    testR2: "0.8285",
    testRmse: "0.5533",
    testMae: "0.4312",
    cvScore: "0.8084 ± 0.011",
  },
  {
    model: "Ridge Regressor",
    testR2: "0.7461",
    testRmse: "0.6732",
    testMae: "0.5318",
    cvScore: "0.7297 ± 0.012",
  },
  {
    model: "Dummy Baseline (Mean)",
    testR2: "-0.0001",
    testRmse: "1.3341",
    testMae: "1.0645",
    cvScore: "-0.0024 ± 0.003",
  }
];

export const BenchmarksModal: React.FC<BenchmarksModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Dark Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/90 backdrop-blur-lg"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative w-full max-w-3xl bg-zinc-950 border border-white/20 rounded-3xl p-6 sm:p-8 shadow-[0_20px_70px_rgba(0,0,0,0.95)] z-10 my-8 overflow-hidden text-white"
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
            <div>
              <span className="text-[10px] tracking-[2px] uppercase text-zinc-400 font-semibold block mb-1">
                VALIDATION SUITE
              </span>
              <h3 className="text-xl sm:text-2xl font-medium text-white tracking-tight flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-white" />
                Model Architecture &amp; Benchmark Report
              </h3>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Intro Description */}
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-6 font-light">
            Evaluated on an isolated 1,000 record test split with 5-fold cross-validation benchmarking across 6 regression models. Tuned Random Forest demonstrates optimal generalization without overfitting.
          </p>

          {/* Benchmark Table */}
          <div className="overflow-x-auto rounded-2xl border border-white/10 mb-6 bg-black/60">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-white/10 text-zinc-400 bg-white/[0.03] text-[11px] uppercase tracking-wider font-mono">
                <tr>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Algorithm</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-center">Test R²</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-center">Test RMSE</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-center">Test MAE</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-right">CV R² Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-zinc-200">
                {benchmarkData.map((row) => (
                  <tr
                    key={row.model}
                    className={row.isWinner ? "bg-white/[0.06] font-medium text-white" : "hover:bg-white/[0.02]"}
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {row.isWinner && (
                          <span className="inline-flex items-center gap-1 text-[10px] bg-white text-black font-bold px-2 py-0.5 rounded-full tracking-wide">
                            <Award className="w-3 h-3" /> WINNER
                          </span>
                        )}
                        <span className={row.isWinner ? "font-semibold text-white" : "text-zinc-300"}>
                          {row.model}
                        </span>
                      </div>
                    </td>
                    <td className={`py-3 px-4 text-center font-mono whitespace-nowrap ${row.isWinner ? "text-white font-bold" : "text-zinc-300"}`}>
                      {row.testR2}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-zinc-400 whitespace-nowrap">
                      {row.testRmse}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-zinc-400 whitespace-nowrap">
                      {row.testMae}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-zinc-300 whitespace-nowrap">
                      {row.cvScore}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Key Architectural Insights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mb-6">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex items-center gap-2 mb-2 text-white font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Feature Importance Rankings</span>
              </div>
              <p className="text-zinc-400 leading-relaxed font-light">
                Screen-to-sleep ratio and perceived stress level account for over <strong className="text-zinc-200">54%</strong> of total decision tree split variance, followed by physical activity buffer.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex items-center gap-2 mb-2 text-white font-medium">
                <Cpu className="w-4 h-4 text-indigo-400" />
                <span>Sub-15ms Latency Inference</span>
              </div>
              <p className="text-zinc-400 leading-relaxed font-light">
                Pre-computed vectorized feature pipelines ensure sub-15ms inference latency across both local in-browser fallback and FastAPI container execution.
              </p>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-4 border-t border-white/10 flex justify-end">
            <button
              onClick={onClose}
              className="bg-white text-black font-semibold px-6 py-2.5 rounded-xl text-xs sm:text-sm hover:bg-zinc-200 transition-all cursor-pointer shadow-lg"
            >
              Close Benchmarks
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BenchmarksModal;
