
import React, { useMemo, useState, useEffect } from 'react';
import { 
  Trophy, 
  Target, 
  ArrowRight,
  AlertCircle,
  ChevronRight,
  Calendar,
  Zap,
  Star,
  Book,
  Edit2,
  Check
} from 'lucide-react';
import { MistakeEntry } from '../types';

interface DashboardProps {
  setActiveTab: (tab: 'dashboard' | 'tutor' | 'writing' | 'mistakes' | 'knowledge') => void;
  mistakesCount: number;
  vocabCount: number;
  recentMistakes: MistakeEntry[];
}

const TEM4_WISDOM = [
  { category: "Dictation", tip: "Focus on grammatical markers (-ed, -s, -ing) to infer missing words during the second reading." },
  { category: "Listening", tip: "Preview the questions to identify whether you need specific facts or the speaker's tone." },
  { category: "Cloze", tip: "The TEM-4 cloze often tests fixed collocations. Pay attention to prepositions following verbs." },
  { category: "Grammar", tip: "Inversion and Subjunctive Mood are high-frequency points. Memorize 'If only' and 'It is high time' structures." },
  { category: "Writing", tip: "Organization matters. Use transition words like 'Furthermore' or 'Consequently' to boost your score." }
];

const WORDS_OF_THE_DAY = [
  { word: "Resilient", definition: "Able to withstand or recover quickly from difficult conditions." },
  { word: "Prudent", definition: "Acting with or showing care and thought for the future." },
  { word: "Scrupulous", definition: "Diligent, thorough, and extremely attentive to details." },
  { word: "Ambiguous", definition: "Open to more than one interpretation; not having one obvious meaning." }
];

const Dashboard: React.FC<DashboardProps> = ({ setActiveTab, mistakesCount, vocabCount, recentMistakes }) => {
  const dynamicTip = useMemo(() => TEM4_WISDOM[Math.floor(Math.random() * TEM4_WISDOM.length)], []);
  const dailyWord = useMemo(() => WORDS_OF_THE_DAY[Math.floor(Math.random() * WORDS_OF_THE_DAY.length)], []);

  // Persistence for Exam Date
  const [examDate, setExamDate] = useState(() => {
    const saved = localStorage.getItem('tem4_exam_date');
    return saved || '2025-06-21';
  });
  const [isEditingDate, setIsEditingDate] = useState(false);

  const daysRemaining = useMemo(() => {
    const target = new Date(examDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  }, [examDate]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setExamDate(newDate);
    localStorage.setItem('tem4_exam_date', newDate);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-600 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-4xl font-black mb-3 tracking-tight">Ready for TEM-4? 🚀</h1>
          <p className="text-indigo-100 mb-8 max-w-lg text-lg font-medium leading-relaxed">
            Elevate your proficiency with AI-powered tutoring and precise writing assessment.
          </p>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => setActiveTab('tutor')}
              className="bg-white text-indigo-700 px-8 py-4 rounded-2xl font-black hover:bg-indigo-50 transition-all shadow-lg flex items-center gap-3 active:scale-95"
            >
              Start AI Tutor
              <ArrowRight size={20} />
            </button>
            <button 
              onClick={() => setActiveTab('writing')}
              className="bg-orange-500 text-white px-8 py-4 rounded-2xl font-black hover:bg-orange-600 transition-all flex items-center gap-3 shadow-lg shadow-orange-900/20 active:scale-95"
            >
              Grade My Essay
            </button>
          </div>
        </div>
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute top-10 right-10 w-32 h-32 bg-indigo-400/20 rounded-full blur-2xl animate-pulse" />
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-indigo-300 transition-colors group relative">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
              <Calendar size={24} />
            </div>
            <button 
              onClick={() => setIsEditingDate(!isEditingDate)}
              className="p-2 text-slate-300 hover:text-indigo-600 transition-colors"
            >
              {isEditingDate ? <Check size={16} /> : <Edit2 size={16} />}
            </button>
          </div>
          
          {isEditingDate ? (
            <input 
              type="date" 
              value={examDate}
              onChange={handleDateChange}
              onBlur={() => setIsEditingDate(false)}
              className="w-full text-lg font-bold bg-slate-50 p-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              autoFocus
            />
          ) : (
            <>
              <p className="text-3xl font-black text-slate-800">{daysRemaining}</p>
              <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-tighter">Days to Exam</p>
            </>
          )}
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-rose-300 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
              <AlertCircle size={24} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Review List</span>
          </div>
          <p className="text-3xl font-black text-slate-800">{mistakesCount}</p>
          <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-tighter">Mistakes Saved</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-emerald-300 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <Book size={24} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vocabulary</span>
          </div>
          <p className="text-3xl font-black text-slate-800">{vocabCount}</p>
          <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-tighter">Mastered Words</p>
        </div>

        <div className="bg-slate-900 p-6 rounded-3xl shadow-xl shadow-slate-200 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <div className="p-3 bg-indigo-500 text-white rounded-2xl">
              <Target size={24} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</span>
          </div>
          <p className="text-3xl font-black text-white relative z-10">Pro</p>
          <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-tighter relative z-10">Study Level</p>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-indigo-500/10 rounded-full group-hover:scale-125 transition-transform duration-700" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Dynamic Tip Section */}
        <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Zap className="text-amber-500" />
              <h3 className="font-black text-slate-800 tracking-tight">Strategy Spotlight</h3>
            </div>
            <span className="text-[10px] bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-black uppercase tracking-widest">
              {dynamicTip.category}
            </span>
          </div>
          <div className="p-10 flex-1 flex flex-col justify-center">
             <p className="text-2xl font-medium text-slate-700 leading-relaxed italic">
               "{dynamicTip.tip}"
             </p>
             <p className="mt-6 text-sm text-slate-400 font-bold flex items-center gap-2">
               <Star size={16} className="fill-slate-400" />
               Expert Tip from TEM-4 Master AI
             </p>
          </div>
        </div>

        {/* Word of the Day Section */}
        <div className="bg-indigo-600 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-100 flex flex-col justify-between group cursor-default">
          <div>
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mb-6">
              <Book size={20} />
            </div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-indigo-200 mb-2">Word of the Day</p>
            <h4 className="text-3xl font-black mb-4 tracking-tighter group-hover:translate-x-2 transition-transform duration-300">
              {dailyWord.word}
            </h4>
            <p className="text-indigo-50 font-medium leading-relaxed opacity-90">
              {dailyWord.definition}
            </p>
          </div>
          <button 
            onClick={() => setActiveTab('knowledge')}
            className="mt-8 flex items-center gap-2 text-sm font-black uppercase tracking-widest text-indigo-200 hover:text-white transition-colors"
          >
            Go to Vocabulary <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Recent Activity List */}
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-black text-slate-800 tracking-tight">Recent Activity</h3>
          <button 
            onClick={() => setActiveTab('mistakes')}
            className="text-indigo-600 text-sm font-black uppercase tracking-widest hover:underline"
          >
            View All
          </button>
        </div>
        <div className="p-6">
          {recentMistakes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
              <AlertCircle size={32} className="mb-2 opacity-20" />
              <p className="text-sm font-medium">No recent mistakes. Keep up the good work!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentMistakes.slice(0, 4).map((m) => (
                <div key={m.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4 group hover:border-indigo-300 transition-all cursor-pointer" onClick={() => setActiveTab('mistakes')}>
                  <div className={`w-2 h-8 rounded-full ${m.type === 'Writing' ? 'bg-orange-500' : 'bg-indigo-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">{m.type}</p>
                    <p className="text-sm text-slate-700 font-bold truncate">
                      {m.content}
                    </p>
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
