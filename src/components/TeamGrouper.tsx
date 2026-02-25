import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Users, Shuffle, LayoutGrid, Download } from "lucide-react";
import { shuffleArray, cn } from "@/lib/utils";

interface TeamGrouperProps {
  names: string[];
  groups: string[][];
  onGroupsChange: (groups: string[][]) => void;
}

export function TeamGrouper({ names, groups, onGroupsChange }: TeamGrouperProps) {
  const [groupSize, setGroupSize] = useState(4);
  const isGrouped = groups.length > 0;

  const handleGroup = () => {
    if (groupSize < 1) return;
    
    // Shuffle and chunk
    const shuffled = shuffleArray(names);
    const newGroups: string[][] = [];
    
    for (let i = 0; i < shuffled.length; i += groupSize) {
      newGroups.push(shuffled.slice(i, i + groupSize));
    }
    
    onGroupsChange(newGroups);
  };

  const downloadCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,Group,Name\n";
    groups.forEach((group, index) => {
      group.forEach(name => {
        csvContent += `Group ${index + 1},${name}\n`;
      });
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "team_groups.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Controls */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap items-end gap-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <Users className="w-4 h-4" />
            每組人數
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max={names.length}
              value={groupSize}
              onChange={(e) => setGroupSize(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-24 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-center"
            />
            <span className="text-slate-500 text-sm">人 / 組</span>
          </div>
        </div>

        <div className="flex-1 flex gap-3">
          <button
            onClick={handleGroup}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-95"
          >
            <Shuffle className="w-4 h-4" />
            開始隨機分組
          </button>
          
          {isGrouped && (
            <button
              onClick={downloadCSV}
              className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all"
            >
              <Download className="w-4 h-4" />
              匯出結果
            </button>
          )}
        </div>

        <div className="text-sm text-slate-500">
          總人數: <span className="font-bold text-slate-800">{names.length}</span> 人
        </div>
      </div>

      {/* Visualization */}
      <AnimatePresence mode="wait">
        {isGrouped ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {groups.map((group, groupIndex) => (
              <motion.div
                key={`group-${groupIndex}`}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1, 
                  y: 0,
                  transition: { delay: groupIndex * 0.05 } 
                }}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-bold text-slate-700">第 {groupIndex + 1} 組</h3>
                  <span className="text-xs font-medium px-2 py-1 bg-white rounded-md text-slate-500 border border-slate-200">
                    {group.length} 人
                  </span>
                </div>
                <div className="p-4 space-y-2">
                  {group.map((member, memberIndex) => (
                    <div 
                      key={`${groupIndex}-${memberIndex}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                        {member.slice(0, 1)}
                      </div>
                      <span className="text-slate-700 font-medium">{member}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <LayoutGrid className="w-16 h-16 mb-4 opacity-20" />
            <p>設定人數並點擊「開始隨機分組」</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
