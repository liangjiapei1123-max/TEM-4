
import React, { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { getDetailedExplanation, extractTextFromImage } from '../services/geminiService';
import { MistakeEntry, SectionType } from '../types';
import { 
  Brain, 
  Loader2, 
  Save, 
  Sparkles, 
  AlertCircle,
  CheckCircle2,
  Trash2,
  XCircle,
  ChevronDown,
  Info,
  Image as ImageIcon,
  Camera,
  ScanText,
  X
} from 'lucide-react';

interface AITutorProps {
  addMistake: (entry: MistakeEntry) => void;
}

const AITutor: React.FC<AITutorProps> = ({ addMistake }) => {
  const [questionText, setQuestionText] = useState('');
  const [section, setSection] = useState<SectionType>(SectionType.GRAMMAR_VOCAB);
  
  const [loading, setLoading] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOcrLoading(true);
    setError(null);
    setImagePreview(URL.createObjectURL(file));

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = (reader.result as string).split(',')[1];
        const extractedText = await extractTextFromImage(base64Data, file.type);
        setQuestionText(extractedText);
      } catch (err: any) {
        setError("Failed to recognize text. Please ensure the image is clear.");
      } finally {
        setOcrLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExplain = async () => {
    const trimmedText = questionText.trim();
    if (!trimmedText) {
      setError("Please enter a question or upload a photo first.");
      return;
    }

    setLoading(true);
    setExplanation(null);
    setError(null);
    setIsSaved(false);

    try {
      const result = await getDetailedExplanation(trimmedText);
      setExplanation(result);
    } catch (e: any) {
      setError(e.message || "An error occurred during analysis.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!explanation) return;
    
    const entry: MistakeEntry = {
      id: Math.random().toString(36).substr(2, 9),
      type: section,
      content: questionText,
      correctAnswer: "Refer to AI Report",
      userAnswer: "N/A",
      explanation: explanation,
      category: "User Uploaded",
      timestamp: Date.now()
    };
    addMistake(entry);
    setIsSaved(true);
  };

  const handleClear = () => {
    setQuestionText('');
    setExplanation(null);
    setError(null);
    setIsSaved(false);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-8 text-white relative">
          <div className="flex items-center gap-4 relative z-10">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <Brain size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight">AI Question Analyzer</h2>
              <p className="text-indigo-100/80 text-sm font-medium mt-1">Paste text or snap a photo for deep exam analysis</p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest">
                <AlertCircle size={16} className="text-indigo-500" />
                Question Content
              </label>
              <div className="flex gap-2">
                <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
                <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-colors">
                  <Camera size={14} /> Capture
                </button>
                <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors">
                  <ImageIcon size={14} /> Upload
                </button>
              </div>
            </div>

            <div className="relative group">
              <textarea
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Paste the question text here... &#10;E.g., The manager _____ the employee's suggestion as impractical."
                className="w-full h-72 p-6 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none resize-none text-slate-700 leading-relaxed text-lg transition-all"
                disabled={ocrLoading}
              />
              {ocrLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60 backdrop-blur-[2px] rounded-2xl animate-in fade-in duration-300">
                  <Loader2 size={40} className="text-indigo-600 animate-spin" />
                  <p className="mt-4 text-sm font-bold text-slate-700">OCR in progress...</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-slate-100 gap-6">
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Section:</span>
              <select value={section} onChange={(e) => setSection(e.target.value as SectionType)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-5 py-3 text-sm font-bold text-slate-700 outline-none">
                {Object.values(SectionType).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            
            <div className="flex gap-4 w-full sm:w-auto">
              <button onClick={handleClear} className="p-4 text-slate-400 hover:text-rose-500 transition-all"><Trash2 size={24} /></button>
              <button 
                onClick={handleExplain}
                disabled={loading || ocrLoading || !questionText.trim()}
                className="px-12 py-4 bg-indigo-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50"
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} />}
                {loading ? 'Analyzing...' : 'Analyze Now'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {explanation && (
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl overflow-hidden animate-in slide-in-from-top-8 duration-700">
          <div className="bg-indigo-50/50 px-10 py-6 border-b border-indigo-100/50 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3 text-indigo-700">
              <Brain size={24} />
              <h3 className="font-black text-lg">AI Analysis Report</h3>
            </div>
            {!isSaved ? (
              <button onClick={handleSave} className="px-6 py-3 bg-white text-indigo-600 border border-indigo-200 rounded-xl font-black text-sm flex items-center gap-2 hover:bg-indigo-600 hover:text-white transition-all">
                <Save size={18} /> Save to Bank
              </button>
            ) : (
              <div className="flex items-center gap-2 text-emerald-600 font-black text-sm bg-emerald-50 px-6 py-3 rounded-xl border border-emerald-100"><CheckCircle2 size={18} /> Saved Successfully</div>
            )}
          </div>
          <div className="p-10 sm:p-12">
            <article className="prose prose-indigo max-w-none">
              <ReactMarkdown>{explanation}</ReactMarkdown>
            </article>
          </div>
        </div>
      )}
    </div>
  );
};

export default AITutor;
