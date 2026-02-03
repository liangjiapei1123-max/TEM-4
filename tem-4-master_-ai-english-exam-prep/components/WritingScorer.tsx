
import React, { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { scoreEssay, extractTextFromImage } from '../services/geminiService';
import { MistakeEntry, SectionType } from '../types';
import { 
  PenTool, 
  Loader2, 
  Sparkles, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Camera, 
  Trash2,
  FileText,
  Info
} from 'lucide-react';

interface WritingScorerProps {
  addMistake: (entry: MistakeEntry) => void;
}

const WritingScorer: React.FC<WritingScorerProps> = ({ addMistake }) => {
  const [promptText, setPromptText] = useState('');
  const [essayContent, setEssayContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [ocrLoading, setOcrLoading] = useState(false);

  const handlePromptOcr = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOcrLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        const text = await extractTextFromImage(base64Data, file.type);
        setPromptText(text);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError("OCR failed for prompt.");
    } finally {
      setOcrLoading(false);
    }
  };

  const handleScore = async () => {
    if (!promptText.trim() || !essayContent.trim()) {
      setError("Please provide both prompt and essay content.");
      return;
    }
    setLoading(true);
    setError(null);
    setReport(null);
    setIsSaved(false);
    try {
      const res = await scoreEssay(promptText, essayContent);
      setReport(res);
    } catch (err) {
      setError("Scoring failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!report) return;
    addMistake({
      id: Math.random().toString(36).substr(2, 9),
      type: SectionType.WRITING,
      content: promptText,
      userAnswer: essayContent,
      explanation: report,
      correctAnswer: "See Evaluation Report",
      category: "Writing Practice",
      timestamp: Date.now()
    });
    setIsSaved(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl overflow-hidden">
        {/* Updated to Orange Gradient */}
        <div className="bg-gradient-to-r from-orange-500 to-amber-600 p-8 text-white">
          <div className="flex items-center gap-4">
            <PenTool size={32} />
            <div>
              <h2 className="text-2xl font-black tracking-tight">AI Writing Examiner</h2>
              <p className="text-orange-50/80 text-sm font-medium mt-1">Full evaluation based on TEM-4 criteria</p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm font-medium flex items-center gap-2">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest">
                <FileText size={16} className="text-orange-500" /> Writing Prompt
              </label>
              <button onClick={() => fileInputRef.current?.click()} className="text-[10px] font-black text-orange-600 bg-orange-50 px-3 py-1.5 rounded-lg flex items-center gap-2 uppercase tracking-widest hover:bg-orange-100 transition-colors">
                <Camera size={14} /> Scan Prompt
              </button>
              <input type="file" className="hidden" ref={fileInputRef} accept="image/*" onChange={handlePromptOcr} />
            </div>
            <textarea value={promptText} onChange={(e) => setPromptText(e.target.value)} placeholder="Enter writing requirements here..." className="w-full h-32 p-5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-orange-500/10 outline-none resize-none text-sm transition-all" />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest">
              <PenTool size={16} className="text-orange-500" /> Essay Body
            </label>
            <textarea value={essayContent} onChange={(e) => setEssayContent(e.target.value)} placeholder="Start writing your essay here..." className="w-full h-96 p-6 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-orange-500/10 outline-none resize-none text-lg leading-relaxed shadow-inner" />
            <div className="flex justify-between items-center px-1">
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Word Count: {essayContent.trim() ? essayContent.trim().split(/\s+/).length : 0}</span>
              <button onClick={() => setEssayContent('')} className="text-[10px] text-slate-400 font-bold hover:text-rose-500 uppercase tracking-widest">Clear All</button>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-center">
            <button onClick={handleScore} disabled={loading || ocrLoading || !essayContent.trim()} className="px-16 py-4 bg-orange-600 text-white rounded-2xl font-black flex items-center gap-3 hover:bg-orange-700 shadow-xl shadow-orange-200 transition-all disabled:opacity-50 active:scale-95">
              {loading ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} />}
              {loading ? 'Evaluating...' : 'Submit & Evaluate'}
            </button>
          </div>
        </div>
      </div>

      {report && (
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl overflow-hidden animate-in slide-in-from-top-8 duration-700">
          <div className="bg-orange-50/50 px-10 py-6 border-b border-orange-100 flex justify-between items-center">
             <div className="flex items-center gap-3 text-orange-800 font-black">
                <CheckCircle2 size={24} />
                <h3 className="text-xl tracking-tight uppercase tracking-widest">AI Assessment Report</h3>
             </div>
             {!isSaved ? (
                <button onClick={handleSave} className="px-6 py-3 bg-white text-orange-600 border border-orange-200 rounded-xl font-black text-sm hover:bg-orange-600 hover:text-white transition-all">
                  <Save size={18} /> Archive to Bank
                </button>
             ) : (
                <div className="px-6 py-3 bg-orange-600 text-white rounded-xl font-black text-sm flex items-center gap-2 shadow-lg shadow-orange-100 animate-in zoom-in-95"><CheckCircle2 size={18} /> Archived</div>
             )}
          </div>
          <div className="p-10 md:p-14">
            <article className="prose prose-orange max-w-none">
              <ReactMarkdown>{report}</ReactMarkdown>
            </article>
          </div>
        </div>
      )}
    </div>
  );
};

export default WritingScorer;
