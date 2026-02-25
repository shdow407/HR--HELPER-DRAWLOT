import { useState, useRef, ChangeEvent, useEffect } from "react";
import { Upload, FileText, X, UserPlus, AlertTriangle, Trash2, RotateCcw, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NameInputProps {
  initialNames?: string[];
  onNamesSubmit: (names: string[]) => void;
  onCancel?: () => void;
}

const MOCK_NAMES = [
  "王小明", "李大華", "張小美", "陳建國", "林雅婷", 
  "黃志明", "吳淑芬", "蔡志強", "楊淑惠", "許家豪",
  "王小明", "謝佳蓉", "劉俊宏", "張小美", "賴志偉",
  "陳建國", "蘇美玲", "郭志偉", "林雅婷", "周家豪"
];

export function NameInput({ onNamesSubmit, initialNames = [], onCancel }: NameInputProps) {
  const [inputText, setInputText] = useState(initialNames.join("\n"));
  const [duplicates, setDuplicates] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const names = inputText
      .split(/[\n,]+/)
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
    
    const seen = new Set();
    const dups = new Set<string>();
    
    names.forEach(name => {
      if (seen.has(name)) {
        dups.add(name);
      }
      seen.add(name);
    });
    
    setDuplicates(Array.from(dups));
  }, [inputText]);

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        const names = text
          .split(/[\n,]+/)
          .map((name) => name.trim())
          .filter((name) => name.length > 0);
        
        setInputText(names.join("\n"));
      }
    };
    reader.readAsText(file);
    // Reset file input
    event.target.value = "";
  };

  const handleUseMockData = () => {
    setInputText(MOCK_NAMES.join("\n"));
  };

  const handleRemoveDuplicate = (nameToRemove: string) => {
    const names = inputText
      .split(/[\n,]+/)
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
    
    // Keep the first occurrence, remove others? Or remove all instances of the duplicate?
    // Usually "Remove duplicate" means "Keep one, remove others".
    // But the user said "pick some to delete".
    // Let's implement: Remove ALL extra copies, keeping one.
    
    let found = false;
    const newNames = names.filter(name => {
      if (name === nameToRemove) {
        if (!found) {
          found = true;
          return true; // Keep first
        }
        return false; // Remove subsequent
      }
      return true;
    });
    
    setInputText(newNames.join("\n"));
  };

  const handleRemoveAllDuplicates = () => {
    const names = inputText
      .split(/[\n,]+/)
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
    
    const uniqueNames = Array.from(new Set(names));
    setInputText(uniqueNames.join("\n"));
  };

  const handleSubmit = () => {
    const names = inputText
      .split(/[\n,]+/)
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
    
    if (names.length > 0) {
      onNamesSubmit(names);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow-lg border border-slate-100"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          {onCancel && (
            <button 
              onClick={onCancel}
              className="mr-2 p-1 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
          )}
          <UserPlus className="w-6 h-6 text-indigo-600" />
          {initialNames.length > 0 ? "編輯名單" : "輸入名單"}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handleUseMockData}
            className="text-sm px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 font-medium transition-colors flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            帶入模擬名單
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="請輸入姓名，每行一個或是用逗號分隔..."
            className="w-full h-64 p-4 text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none font-mono text-sm leading-relaxed"
          />
          {inputText && (
            <button
              onClick={() => setInputText("")}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full transition-colors"
              title="清空內容"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Duplicate Warning */}
        <AnimatePresence>
          {duplicates.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-amber-50 border border-amber-200 rounded-xl p-4 overflow-hidden"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-amber-800">發現重複名單 ({duplicates.length})</h3>
                    <button
                      onClick={handleRemoveAllDuplicates}
                      className="text-xs px-2 py-1 bg-amber-100 text-amber-700 rounded hover:bg-amber-200 font-medium transition-colors"
                    >
                      全部移除重複 (保留一個)
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {duplicates.map(name => (
                      <div key={name} className="flex items-center gap-1 px-2 py-1 bg-white border border-amber-200 rounded text-sm text-amber-800">
                        <span>{name}</span>
                        <button
                          onClick={() => handleRemoveDuplicate(name)}
                          className="hover:bg-amber-100 rounded-full p-0.5 text-amber-600"
                          title={`移除重複的 ${name}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-4 pt-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-slate-200 text-slate-600 font-medium rounded-xl hover:border-indigo-200 hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-200"
          >
            <Upload className="w-5 h-5" />
            上傳 CSV
          </button>
          <input
            type="file"
            accept=".csv,.txt"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            onClick={handleSubmit}
            disabled={!inputText.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-200 transition-all duration-200"
          >
            <FileText className="w-5 h-5" />
            {initialNames.length > 0 ? "更新名單" : "開始使用"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
