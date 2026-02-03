
import React, { useState, useMemo } from 'react';
import { VocabularyItem } from '../types';
import { generateVocabDetail } from '../services/geminiService';
import { 
  BookOpen, 
  Search, 
  Trash2, 
  Sparkles, 
  Loader2,
  Plus,
  ArrowRight,
  X
} from 'lucide-react';

interface HubProps {
  vocab: VocabularyItem[];
  setVocab: React.Dispatch<React.SetStateAction<VocabularyItem[]>>;
}

const KnowledgeHub: React.FC<HubProps> = ({ vocab, setVocab }) => {
  const [newWord, setNewWord] = useState('');
  const [addingVocab, setAddingVocab] = useState(false);
  const [vocabSearchInput, setVocabSearchInput] = useState('');
  const [vocabActiveSearch, setVocabActiveSearch] = useState('');

  const handleAddVocab = async () => {
    if (!newWord.trim()) return;
    setAddingVocab(true);
    try {
      const detail = await generateVocabDetail(newWord);
      const newItem: VocabularyItem = {
        id: Math.random().toString(36).substr(2, 9),
        word: newWord,
        meaning: detail.meaning,
        example: detail.example,
        addedAt: Date.now()
      };
      const updated = [newItem, ...vocab];
      setVocab(updated);
      localStorage.setItem('tem4_vocab', JSON.stringify(updated));
      setNewWord('');
    } catch (e) {
      console.error(e);
    } finally {
      setAddingVocab(false);
    }
  };

  const removeVocab = (id: string) => {
    const updated = vocab.filter(v => v.id !== id);
    setVocab(updated);
    localStorage.setItem('tem4_vocab', JSON.stringify(updated));
  };

  const handleVocabSearch = () => {
    setVocabActiveSearch(vocabSearchInput.trim());
  };

  const filteredVocab = useMemo(() => {
    if (!vocabActiveSearch) return vocab;
    const searchLower = vocabActiveSearch.toLowerCase();
    return vocab.filter(v => 
      v.word.toLowerCase().includes(searchLower) || 
      v.meaning.toLowerCase().includes(searchLower)
    );
  }, [vocab, vocabActiveSearch]);

  const highlightText = (text: string, highlight: string) => {
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === highlight.toLowerCase() ? (
            <span key={i} className="text-rose-600 font-bold bg-rose-50 px-0.5 rounded">{part}</span>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center justify-between overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase tracking-widest">TEM-4 Vocabulary</h2>
          <p className="text-slate-500 text-sm mt-1">Collect unfamiliar words; AI will generate standard definitions.</p>
        </div>
        <BookOpen size={40} className="text-indigo-600 relative z-10" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl" />
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 flex gap-2 w-full">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="text" placeholder="Search words or meanings..." value={vocabSearchInput} onChange={(e) => setVocabSearchInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleVocabSearch()} className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm" />
            </div>
            <button onClick={handleVocabSearch} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-sm hover:bg-indigo-700 transition-all">Search</button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h4 className="text-xs font-black text-slate-400 mb-4 flex items-center gap-2 uppercase tracking-widest">Add New Word</h4>
          <div className="flex gap-3">
            <input type="text" value={newWord} onChange={(e) => setNewWord(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddVocab()} placeholder="Type a word..." className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
            <button onClick={handleAddVocab} disabled={addingVocab || !newWord.trim()} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50">
              {addingVocab ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />} Define & Add
            </button>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 min-h-[400px]">
          <h3 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-widest">My Collection ({filteredVocab.length})</h3>
          {filteredVocab.length === 0 ? (
            <div className="py-20 text-center text-slate-400">Empty list. Add your first word!</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredVocab.map(v => (
                <div key={v.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-lg font-black text-indigo-700">{highlightText(v.word, vocabActiveSearch)}</h4>
                    <button onClick={() => removeVocab(v.id)} className="text-slate-300 hover:text-rose-500"><Trash2 size={16} /></button>
                  </div>
                  <p className="text-sm font-bold text-slate-800 mb-2">{highlightText(v.meaning, vocabActiveSearch)}</p>
                  <div className="bg-white p-3 rounded-lg border border-slate-100 italic text-xs text-slate-500 flex gap-2">
                    <ArrowRight size={12} className="shrink-0 mt-0.5 text-indigo-400" /> {v.example}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeHub;
