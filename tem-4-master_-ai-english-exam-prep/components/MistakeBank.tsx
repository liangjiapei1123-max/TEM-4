
import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { MistakeEntry, SectionType } from '../types';
import { 
  Trash2, 
  AlertCircle, 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  BookOpen,
  Calendar,
  X,
  PenTool,
  ClipboardCheck
} from 'lucide-react';

interface MistakeBankProps {
  mistakes: MistakeEntry[];
  removeMistake: (id: string) => void;
}

const MistakeBank: React.FC<MistakeBankProps> = ({ mistakes, removeMistake }) => {
  const [filter, setFilter] = useState<string>('all');
  const [searchInput, setSearchInput] = useState<string>('');
  const [activeSearch, setActiveSearch] = useState<string>('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const handleSearch = () => setActiveSearch(searchInput.trim());
  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedIds);
    newExpanded.has(id) ? newExpanded.delete(id) : newExpanded.add(id);
    setExpandedIds(newExpanded);
  };

  const filtered = useMemo(() => {
    return mistakes.filter(m => {
      const matchesFilter = filter === 'all' || m.type === filter;
      const matchesSearch = !activeSearch || 
                            m.content.toLowerCase().includes(activeSearch.toLowerCase()) || 
                            m.userAnswer.toLowerCase().includes(activeSearch.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [mistakes, filter, activeSearch]);

  const categories = ['all', ...Array.from(new Set(mistakes.map(m => m.type)))];

  const highlightText = (text: string, highlight: string) => {
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === highlight.toLowerCase() ? (
            <span key={i} className="text-rose-600 font-black bg-rose-50 px-0.5 rounded">{part}</span>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  return (
    <div className="space-y-8 pb-20 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row gap-4 items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 flex gap-2 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder="Search mistakes, essays, or categories..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm" />
          <button onClick={handleSearch} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-indigo-100">Search</button>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-full md:w-auto bg-slate-50 border border-slate-200 text-slate-600 text-sm font-bold rounded-2xl px-4 py-3 cursor-pointer outline-none">
          {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Types' : c}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-[2rem] border-2 border-dashed border-slate-200 p-20 text-center text-slate-400">
          <AlertCircle size={40} className="mx-auto mb-4 opacity-20" />
          <p className="text-xl font-black text-slate-600 uppercase tracking-widest">No Records Found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((m) => {
            const isExpanded = expandedIds.has(m.id);
            const isWriting = m.type === SectionType.WRITING;
            return (
              <div key={m.id} className={`bg-white border rounded-[1.5rem] overflow-hidden transition-all duration-300 ${isExpanded ? (isWriting ? 'border-orange-400 shadow-xl shadow-orange-50' : 'border-indigo-400 shadow-xl shadow-indigo-50') : 'border-slate-200 hover:border-slate-300'}`}>
                <div onClick={() => toggleExpand(m.id)} className="p-5 flex items-center justify-between cursor-pointer">
                  <div className="flex-1 truncate pr-4">
                    <span className={`px-2 py-0.5 text-[8px] font-black rounded uppercase tracking-[0.2em] mb-2 inline-block ${isWriting ? 'bg-orange-100 text-orange-700' : 'bg-indigo-100 text-indigo-700'}`}>{m.type}</span>
                    <p className="text-slate-800 font-black text-base truncate">
                      {isWriting && isExpanded ? 'Viewing Writing Evaluation Report' : highlightText(m.content, activeSearch)}
                    </p>
                  </div>
                  <div className={`p-2 rounded-lg transition-colors ${isExpanded ? (isWriting ? 'bg-orange-600' : 'bg-indigo-600') + ' text-white' : 'text-slate-400 bg-slate-50'}`}>
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>
                {isExpanded && (
                  <div className="px-6 pb-8 border-t border-slate-50 space-y-6 mt-4 animate-in slide-in-from-top-4 duration-300">
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-black uppercase text-slate-400 mb-2">{isWriting ? 'Prompt' : 'Original Question'}</p>
                      <p className="text-slate-800 font-medium whitespace-pre-wrap">{m.content}</p>
                    </div>
                    {m.userAnswer && (
                      <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 italic">
                        <p className="text-[10px] font-black uppercase text-amber-600 mb-2">{isWriting ? 'My Essay Body' : 'My Response'}</p>
                        <p className="text-slate-800 font-medium whitespace-pre-wrap">{m.userAnswer}</p>
                      </div>
                    )}
                    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                      <p className={`text-[10px] font-black uppercase mb-4 ${isWriting ? 'text-orange-600' : 'text-indigo-600'}`}>{isWriting ? 'AI Assessment Report' : 'AI Detailed Analysis'}</p>
                      <article className={`prose prose-sm max-w-none ${isWriting ? 'prose-orange' : 'prose-indigo'}`}>
                        <ReactMarkdown>{m.explanation}</ReactMarkdown>
                      </article>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                        <Calendar size={12} />
                        Recorded on {new Date(m.timestamp).toLocaleDateString()}
                      </p>
                      <button onClick={() => removeMistake(m.id)} className="text-[10px] font-black text-rose-500 uppercase flex items-center gap-2 hover:underline"><Trash2 size={12} /> Remove Record</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MistakeBank;
