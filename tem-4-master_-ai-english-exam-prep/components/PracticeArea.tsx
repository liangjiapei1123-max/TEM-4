
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { SectionType, Question, MistakeEntry, VocabularyItem } from '../types';
import { generatePracticeQuestions, getDetailedExplanation, generateVocabDetail } from '../services/geminiService';
import { 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Info,
  Sparkles,
  RefreshCw,
  Send,
  ChevronRight,
  Save,
  Brain,
  Plus
} from 'lucide-react';

interface PracticeAreaProps {
  addMistake: (entry: MistakeEntry) => void;
  addToVocab: (item: VocabularyItem) => void;
}

const PracticeArea: React.FC<PracticeAreaProps> = ({ addMistake, addToVocab }) => {
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [deepDive, setDeepDive] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [saved, setSaved] = useState(false);

  const startPractice = async (section: SectionType) => {
    setLoading(true);
    setQuestions([]);
    try {
      const qs = await generatePracticeQuestions(section);
      setQuestions(qs);
      setCurrentIndex(0);
      setSelectedOption(null);
      setIsSubmitted(false);
      setDeepDive(null);
      setSaved(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeepDive = async () => {
    if (!selectedOption) return;
    setAnalyzing(true);
    try {
      const res = await getDetailedExplanation(
        `Question: ${questions[currentIndex].content}\nOptions: ${questions[currentIndex].options?.join(', ')}\nCorrect Answer: ${questions[currentIndex].correctAnswer}\nUser Selected: ${selectedOption}`
      );
      setDeepDive(res);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveMistake = () => {
    if (!selectedOption) return;
    addMistake({
      ...questions[currentIndex],
      userAnswer: selectedOption,
      timestamp: Date.now()
    });
    setSaved(true);
  };

  const handleAddVocab = async (word: string) => {
    try {
      const detail = await generateVocabDetail(word);
      addToVocab({
        id: Math.random().toString(36).substr(2, 9),
        word,
        meaning: detail.meaning,
        example: detail.example,
        addedAt: Date.now()
      });
      alert(`Added "${word}" to Vocabulary List!`);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="animate-spin mb-4 text-indigo-600" size={48} />
        <p className="text-slate-600 font-medium">正在由 AI 为您挑选专四真题难度题目...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(SectionType).map(section => (
          <button
            key={section}
            onClick={() => startPractice(section)}
            className="group bg-white p-6 rounded-3xl border border-slate-200 hover:border-indigo-400 hover:shadow-xl transition-all text-left"
          >
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Brain size={24} />
            </div>
            <h3 className="font-bold text-slate-800">{section}</h3>
            <p className="text-xs text-slate-400 mt-2">点击开始该版块的针对性练习 session。</p>
          </button>
        ))}
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const isCorrect = isSubmitted && selectedOption === currentQ.correctAnswer;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4">
        <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{currentQ.type} • {currentIndex + 1}/{questions.length}</span>
          <button onClick={() => setQuestions([])} className="text-xs text-slate-400 hover:text-slate-600">退出练习</button>
        </div>

        <div className="p-8">
          <div className="flex justify-between gap-4 mb-6">
            <p className="text-xl text-slate-800 font-medium leading-relaxed">{currentQ.content}</p>
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => {
                  const word = prompt("请输入要收藏的生词：");
                  if (word) handleAddVocab(word);
                }}
                className="p-2 text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                title="添加到生词本"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {currentQ.options?.map((opt, i) => {
              const letter = String.fromCharCode(65 + i);
              const isSelected = selectedOption === opt;
              const isShowingCorrect = isSubmitted && opt === currentQ.correctAnswer;
              const isShowingWrong = isSubmitted && isSelected && !isCorrect;

              return (
                <button
                  key={i}
                  disabled={isSubmitted}
                  onClick={() => setSelectedOption(opt)}
                  className={`w-full p-4 rounded-2xl border text-left flex items-center gap-4 transition-all ${
                    isShowingCorrect ? 'bg-emerald-50 border-emerald-400 text-emerald-800' :
                    isShowingWrong ? 'bg-rose-50 border-rose-400 text-rose-800' :
                    isSelected ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                    isShowingCorrect ? 'bg-emerald-500 text-white' : 
                    isShowingWrong ? 'bg-rose-500 text-white' : 
                    isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>{letter}</span>
                  <span className="flex-1">{opt}</span>
                </button>
              );
            })}
          </div>

          {isSubmitted && (
            <div className="mt-8 space-y-4">
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2 mb-2">
                  <Info size={18} className="text-indigo-600" />
                  <span className="font-bold text-slate-800">快速解析</span>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">{currentQ.explanation}</p>
              </div>

              {!isCorrect && !saved && (
                <div className="flex gap-3">
                  <button 
                    onClick={handleSaveMistake}
                    className="flex-1 py-3 bg-rose-50 text-rose-600 rounded-xl font-bold flex items-center justify-center gap-2 border border-rose-100 hover:bg-rose-100"
                  >
                    <Save size={18} /> 保存到错题本
                  </button>
                  <button 
                    onClick={handleDeepDive}
                    disabled={analyzing}
                    className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {analyzing ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                    AI 深度解析
                  </button>
                </div>
              )}

              {saved && (
                <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl text-center font-bold text-sm border border-emerald-100">
                  题目已成功存入您的错题本！
                </div>
              )}

              {deepDive && (
                <div className="p-8 bg-indigo-50 rounded-2xl border border-indigo-100 animate-in slide-in-from-top-2">
                  <h4 className="font-bold text-indigo-900 mb-4 flex items-center gap-2">
                    <Brain size={18} /> AI 导师深度点评
                  </h4>
                  <article className="prose prose-sm prose-indigo max-w-none">
                    <ReactMarkdown>
                      {deepDive}
                    </ReactMarkdown>
                  </article>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-6 bg-white border-t border-slate-100 flex justify-end">
          {!isSubmitted ? (
            <button
              disabled={!selectedOption}
              onClick={() => setIsSubmitted(true)}
              className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-black transition-colors disabled:opacity-30"
            >
              检查答案
            </button>
          ) : (
            <button
              onClick={() => {
                if (currentIndex < questions.length - 1) {
                  setCurrentIndex(currentIndex + 1);
                  setIsSubmitted(false);
                  setSelectedOption(null);
                  setDeepDive(null);
                  setSaved(false);
                } else {
                  setQuestions([]);
                }
              }}
              className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 flex items-center gap-2"
            >
              {currentIndex < questions.length - 1 ? '下一题' : '结束练习'} <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PracticeArea;
