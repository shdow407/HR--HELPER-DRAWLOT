import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Trophy, RefreshCw, Trash2, Settings2 } from "lucide-react";
import { shuffleArray, cn } from "@/lib/utils";

interface LuckyDrawProps {
  names: string[];
  history: string[];
  onHistoryChange: (history: string[]) => void;
}

export function LuckyDraw({ names, history, onHistoryChange }: LuckyDrawProps) {
  const [winner, setWinner] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [displayNames, setDisplayNames] = useState<string[]>([]);
  const [allowRepeat, setAllowRepeat] = useState(false);
  
  // Filter out history if repeat is not allowed
  const availableNames = allowRepeat 
    ? names 
    : names.filter(name => !history.includes(name));

  useEffect(() => {
    if (isSpinning) {
      const interval = setInterval(() => {
        const randomName = availableNames[Math.floor(Math.random() * availableNames.length)];
        setDisplayNames(prev => [randomName, ...prev.slice(0, 4)]);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isSpinning, availableNames]);

  const startDraw = () => {
    if (availableNames.length === 0) {
      alert("所有名單已抽完！");
      return;
    }
    setIsSpinning(true);
    setWinner(null);
    
    // Spin for 2 seconds
    setTimeout(() => {
      setIsSpinning(false);
      const finalWinner = availableNames[Math.floor(Math.random() * availableNames.length)];
      setWinner(finalWinner);
      onHistoryChange([finalWinner, ...history]);
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#8b5cf6', '#ec4899']
      });
    }, 2000);
  };

  const clearHistory = () => {
    if (confirm("確定要清除抽獎紀錄嗎？")) {
      onHistoryChange([]);
      setWinner(null);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allowRepeat}
              onChange={(e) => setAllowRepeat(e.target.checked)}
              className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
            />
            <span className="font-medium">允許重複中獎</span>
          </label>
          <div className="h-6 w-px bg-slate-200" />
          <span className="text-slate-500 text-sm">
            剩餘名額: <span className="font-bold text-slate-800">{availableNames.length}</span>
          </span>
        </div>
        
        <button
          onClick={clearHistory}
          disabled={history.length === 0}
          className="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-4 h-4" />
          清除紀錄
        </button>
      </div>

      {/* Main Draw Area */}
      <div className="relative h-96 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col items-center justify-center p-8 text-white">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
        
        <AnimatePresence mode="wait">
          {!winner && !isSpinning && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center space-y-6 z-10"
            >
              <Trophy className="w-24 h-24 mx-auto text-yellow-300 drop-shadow-lg" />
              <h2 className="text-4xl font-bold tracking-tight">準備好抽獎了嗎？</h2>
              <button
                onClick={startDraw}
                disabled={availableNames.length === 0}
                className="px-8 py-4 bg-white text-indigo-600 text-xl font-bold rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                開始抽獎
              </button>
            </motion.div>
          )}

          {isSpinning && (
            <div className="flex flex-col items-center gap-4 z-10 w-full max-w-md">
              <div className="text-2xl font-medium text-indigo-200">正在抽出幸運兒...</div>
              <div className="w-full h-32 overflow-hidden relative mask-gradient-y">
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  {displayNames.map((name, i) => (
                    <motion.div
                      key={`${name}-${i}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1 - i * 0.2, y: i * 40 }}
                      className="text-4xl font-bold"
                    >
                      {name}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {winner && !isSpinning && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              className="text-center space-y-6 z-10"
            >
              <div className="text-2xl font-medium text-indigo-200">恭喜獲獎者</div>
              <div className="text-6xl md:text-8xl font-black text-white drop-shadow-2xl tracking-tight py-4">
                {winner}
              </div>
              <button
                onClick={startDraw}
                className="px-8 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-bold rounded-full transition-all border border-white/40"
              >
                再抽一次
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* History */}
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
        >
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-indigo-500" />
            中獎紀錄 ({history.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {history.map((name, i) => (
              <motion.span
                key={`${name}-${i}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium border border-indigo-100"
              >
                {name}
              </motion.span>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
