
import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  History, 
  LayoutDashboard, 
  ChevronRight,
  GraduationCap,
  Brain,
  PenTool
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import AITutor from './components/AITutor';
import WritingScorer from './components/WritingScorer';
import MistakeBank from './components/MistakeBank';
import KnowledgeHub from './components/KnowledgeHub';
import { MistakeEntry, VocabularyItem } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tutor' | 'writing' | 'mistakes' | 'knowledge'>('dashboard');
  
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([]);

  useEffect(() => {
    const sMistakes = localStorage.getItem('tem4_mistakes');
    const sVocab = localStorage.getItem('tem4_vocab');

    if (sMistakes) setMistakes(JSON.parse(sMistakes));
    if (sVocab) setVocabulary(JSON.parse(sVocab));
  }, []);

  const addMistake = (entry: MistakeEntry) => {
    const updated = [entry, ...mistakes];
    setMistakes(updated);
    localStorage.setItem('tem4_mistakes', JSON.stringify(updated));
  };

  const removeMistake = (id: string) => {
    const updated = mistakes.filter(m => m.id !== id);
    setMistakes(updated);
    localStorage.setItem('tem4_mistakes', JSON.stringify(updated));
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tutor', label: 'AI Tutor', icon: Brain },
    { id: 'writing', label: 'Writing Scorer', icon: PenTool },
    { id: 'mistakes', label: 'Mistake Bank', icon: History },
    { id: 'knowledge', label: 'Vocabulary', icon: BookOpen },
  ] as const;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex shadow-sm">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-lg shadow-indigo-100">
            <GraduationCap size={24} />
          </div>
          <h1 className="font-bold text-xl text-slate-800 tracking-tight">TEM-4 Master</h1>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === item.id
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
              >
                <Icon size={20} className={activeTab === item.id ? 'text-indigo-600' : ''} />
                <span className="font-medium text-sm">{item.label}</span>
                {activeTab === item.id && <ChevronRight size={16} className="ml-auto" />}
              </button>
            );
          })}
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-slate-900 rounded-2xl p-4 text-white shadow-lg overflow-hidden relative">
            <div className="relative z-10">
              <p className="text-[10px] font-semibold text-slate-400 uppercase mb-1">Study Stats</p>
              <div className="space-y-1">
                <p className="text-xs text-slate-300">Errors: {mistakes.length}</p>
                <p className="text-xs text-slate-300">Words: {vocabulary.length}</p>
              </div>
            </div>
            <div className="absolute -right-4 -bottom-4 bg-indigo-500 w-16 h-16 rounded-full opacity-10" />
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">
            {navItems.find(i => i.id === activeTab)?.label}
          </h2>
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[10px] uppercase tracking-widest border border-indigo-200">
              English Major v4.0
            </div>
          </div>
        </header>

        <div className="p-8 max-w-5xl mx-auto">
          {activeTab === 'dashboard' && (
            <Dashboard 
              setActiveTab={setActiveTab} 
              mistakesCount={mistakes.length} 
              vocabCount={vocabulary.length}
              recentMistakes={mistakes}
            />
          )}
          {activeTab === 'tutor' && <AITutor addMistake={addMistake} />}
          {activeTab === 'writing' && <WritingScorer addMistake={addMistake} />}
          {activeTab === 'mistakes' && <MistakeBank mistakes={mistakes} removeMistake={removeMistake} />}
          {activeTab === 'knowledge' && <KnowledgeHub vocab={vocabulary} setVocab={setVocabulary} />}
        </div>
      </main>
    </div>
  );
};

export default App;
