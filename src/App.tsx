/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Users, Edit2 } from "lucide-react";
import { NameInput } from "@/components/NameInput";
import { LuckyDraw } from "@/components/LuckyDraw";
import { TeamGrouper } from "@/components/TeamGrouper";
import { cn } from "@/lib/utils";

type Tab = "draw" | "group";

export default function App() {
  const [names, setNames] = useState<string[]>([]);
  const [view, setView] = useState<"input" | "app">("input");
  const [activeTab, setActiveTab] = useState<Tab>("draw");
  const [drawHistory, setDrawHistory] = useState<string[]>([]);
  const [teamGroups, setTeamGroups] = useState<string[][]>([]);

  const handleNamesSubmit = (newNames: string[]) => {
    // If names changed significantly, we might want to reset history.
    // For now, let's reset if the count is different or just keep it simple.
    // The user didn't explicitly ask to keep history on edit, but it's nice.
    // However, if names are removed, history might contain invalid names.
    // Let's filter history to only include names that are still in the list.
    
    const newNameSet = new Set(newNames);
    setDrawHistory(prev => prev.filter(n => newNameSet.has(n)));
    
    // For groups, it's harder to reconcile. Let's reset groups if names change.
    if (newNames.length !== names.length || !newNames.every((n, i) => n === names[i])) {
       setTeamGroups([]);
    }

    setNames(newNames);
    setView("app");
  };

  const handleEditList = () => {
    setView("input");
  };

  const handleCancelEdit = () => {
    if (names.length > 0) {
      setView("app");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              HR Lucky Draw & Grouper
            </h1>
          </div>
          
          {names.length > 0 && view === "app" && (
            <button
              onClick={handleEditList}
              className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              修改名單
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {view === "input" ? (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-[60vh]"
            >
              <div className="text-center mb-8 space-y-2">
                <h2 className="text-3xl font-bold text-slate-900">歡迎使用</h2>
                <p className="text-slate-500 text-lg">
                  請先輸入或上傳參與者名單以開始使用功能
                </p>
              </div>
              <NameInput 
                initialNames={names}
                onNamesSubmit={handleNamesSubmit} 
                onCancel={names.length > 0 ? handleCancelEdit : undefined}
              />
            </motion.div>
          ) : (
            <motion.div
              key="main"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Tabs */}
              <div className="flex justify-center">
                <div className="bg-white p-1 rounded-xl border border-slate-200 shadow-sm inline-flex">
                  <button
                    onClick={() => setActiveTab("draw")}
                    className={cn(
                      "flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                      activeTab === "draw"
                        ? "bg-indigo-50 text-indigo-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    <Sparkles className="w-4 h-4" />
                    幸運抽獎
                  </button>
                  <button
                    onClick={() => setActiveTab("group")}
                    className={cn(
                      "flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                      activeTab === "group"
                        ? "bg-indigo-50 text-indigo-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    <Users className="w-4 h-4" />
                    分組工具
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="min-h-[500px]">
                <AnimatePresence mode="wait">
                  {activeTab === "draw" ? (
                    <motion.div
                      key="draw"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2 }}
                    >
                      <LuckyDraw 
                        names={names} 
                        history={drawHistory}
                        onHistoryChange={setDrawHistory}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="group"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      <TeamGrouper 
                        names={names}
                        groups={teamGroups}
                        onGroupsChange={setTeamGroups}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

