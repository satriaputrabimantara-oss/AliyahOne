
import React, { useState } from 'react';
import { Grade, Subject, QuizQuestion } from '../types';
import { GeminiService } from '../services/geminiService';
import { ArrowLeft, CheckCircle2, XCircle, BrainCircuit, RefreshCcw, Award, ChevronRight, Loader2 } from 'lucide-react';

interface PracticeModeProps {
  onBack: () => void;
  onComplete: () => void;
  geminiService: GeminiService;
  isDarkMode: boolean;
}

const GRADES: Grade[] = ['10', '11', '12'];
const SUBJECTS: Subject[] = ['Mathematics', 'Physics', 'Biology', 'History', 'Economics', 'English'];

const PracticeMode: React.FC<PracticeModeProps> = ({ onBack, onComplete, geminiService, isDarkMode }) => {
  const [step, setStep] = useState<'setup' | 'loading' | 'quiz' | 'result'>('setup');
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(string | null)[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);

  const startQuiz = async () => {
    if (!selectedGrade || !selectedSubject) return;
    setStep('loading');
    try {
      const q = await geminiService.generateQuiz(selectedGrade, selectedSubject);
      setQuestions(q);
      setUserAnswers(new Array(q.length).fill(null));
      setStep('quiz');
    } catch (error) {
      alert("Gagal memuat soal. Coba lagi nanti.");
      setStep('setup');
    }
  };

  const handleAnswer = (option: string) => {
    if (showExplanation) return;
    const newAnswers = [...userAnswers];
    newAnswers[currentIndex] = option;
    setUserAnswers(newAnswers);
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowExplanation(false);
    } else {
      setStep('result');
      onComplete();
    }
  };

  const score = userAnswers.filter((ans, idx) => ans === questions[idx]?.correctAnswer).length;

  const cardClass = isDarkMode ? 'bg-zinc-900 border-zinc-800 shadow-2xl' : 'bg-white border-slate-200 shadow-xl';
  const textClass = isDarkMode ? 'text-white' : 'text-slate-900';
  const subtextClass = isDarkMode ? 'text-zinc-500' : 'text-slate-500';

  if (step === 'setup') {
    return (
      <div className="max-w-4xl mx-auto p-6 sm:p-12 space-y-12 animate-in fade-in slide-in-from-bottom-5">
        <div className="flex items-center gap-5">
          <button onClick={onBack} className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'} p-3 border hover:border-yellow-400 rounded-2xl text-yellow-500 transition-all active:scale-90`}>
            <ArrowLeft size={28} />
          </button>
          <div>
            <h2 className={`text-4xl font-black ${textClass} tracking-tighter uppercase`}>Asah Otak <span className="text-yellow-400">Box</span></h2>
            <p className={`${subtextClass} font-medium`}>Uji kemampuanmu dengan soal kurikulum terbaru.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <h3 className="text-xs font-black text-yellow-500 uppercase tracking-[0.2em] px-1">1. Pilih Jenjang Kelas</h3>
            <div className="grid grid-cols-3 gap-4">
              {GRADES.map(g => (
                <button
                  key={g}
                  onClick={() => setSelectedGrade(g)}
                  className={`p-6 rounded-[2rem] border-2 transition-all font-black text-lg ${
                    selectedGrade === g 
                      ? 'border-yellow-400 bg-yellow-400 text-black shadow-lg shadow-yellow-400/20 scale-105' 
                      : `${isDarkMode ? 'border-zinc-800 bg-zinc-900 text-zinc-500' : 'border-slate-100 bg-white text-slate-400'} hover:border-yellow-200`
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-xs font-black text-yellow-500 uppercase tracking-[0.2em] px-1">2. Pilih Mata Pelajaran</h3>
            <div className="grid grid-cols-2 gap-4">
              {SUBJECTS.map(s => (
                <button
                  key={s}
                  onClick={() => setSelectedSubject(s)}
                  className={`p-4 rounded-2xl border-2 transition-all text-sm font-black uppercase tracking-widest ${
                    selectedSubject === s 
                      ? 'border-yellow-400 bg-yellow-400 text-black shadow-lg shadow-yellow-400/20' 
                      : `${isDarkMode ? 'border-zinc-800 bg-zinc-900 text-zinc-500' : 'border-slate-100 bg-white text-slate-400'} hover:border-yellow-200`
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={startQuiz}
          disabled={!selectedGrade || !selectedSubject}
          className={`w-full py-6 rounded-3xl font-black text-xl tracking-tighter transition-all ${
            selectedGrade && selectedSubject 
              ? 'bg-yellow-400 text-black shadow-2xl hover:bg-yellow-300' 
              : `${isDarkMode ? 'bg-zinc-800 text-zinc-700' : 'bg-slate-200 text-slate-400'} cursor-not-allowed`
          }`}
        >
          MULAI LATIHAN SEKARANG
        </button>
      </div>
    );
  }

  if (step === 'loading') {
    return (
      <div className={`h-full flex flex-col items-center justify-center p-8 text-center space-y-8 transition-colors duration-500 ${isDarkMode ? 'bg-black' : 'bg-slate-50'}`}>
        <div className="relative">
          <div className={`w-28 h-28 border-[6px] ${isDarkMode ? 'border-zinc-900' : 'border-slate-200'} border-t-yellow-400 rounded-full animate-spin`}></div>
          <BrainCircuit className="absolute inset-0 m-auto text-yellow-400" size={40} />
        </div>
        <div className="space-y-3">
          <h3 className={`text-3xl font-black ${textClass} tracking-tighter uppercase`}>Menyiapkan Materi...</h3>
          <p className={`${subtextClass} max-w-xs font-medium`}>AliyahOne sedang meramu soal latihan terbaik dari kurikulum Merdeka.</p>
        </div>
      </div>
    );
  }

  if (step === 'quiz') {
    const q = questions[currentIndex];
    const userAns = userAnswers[currentIndex];
    return (
      <div className={`max-w-4xl mx-auto p-6 sm:p-12 space-y-10 animate-in fade-in duration-500 ${isDarkMode ? 'bg-black' : 'bg-slate-50'}`}>
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <span className="px-5 py-2 bg-yellow-400 text-black rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
              Soal {currentIndex + 1} / {questions.length}
            </span>
            <div className={`text-sm ${subtextClass} font-bold uppercase tracking-widest px-1`}>Kelas {selectedGrade} • {selectedSubject}</div>
          </div>
          <div className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-slate-200 border-slate-300'} w-48 h-3 rounded-full overflow-hidden p-0.5 border shadow-inner`}>
            <div className="h-full bg-yellow-400 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(250,204,21,0.5)]" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}></div>
          </div>
        </div>

        <div className={`${cardClass} p-8 sm:p-12 rounded-[3.5rem] border space-y-10`}>
          <h3 className={`text-2xl sm:text-3xl font-black leading-tight ${textClass} tracking-tight`}>
            {q.question}
          </h3>

          <div className="grid gap-5">
            {q.options.map((option, idx) => {
              let stateClass = isDarkMode ? "border-zinc-800 bg-black text-zinc-400 hover:border-yellow-400/50 hover:text-white" : "border-slate-100 bg-slate-50 text-slate-500 hover:border-yellow-400 hover:text-slate-900";
              let icon = null;
              if (showExplanation) {
                if (option === q.correctAnswer) {
                  stateClass = "border-yellow-400 bg-yellow-400 text-black font-black ring-8 ring-yellow-400/10";
                  icon = <CheckCircle2 size={24} />;
                } else if (option === userAns) {
                  stateClass = "border-rose-500 bg-rose-500 text-white font-black opacity-100";
                  icon = <XCircle size={24} />;
                } else {
                  stateClass = "opacity-20";
                }
              }
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(option)}
                  disabled={showExplanation}
                  className={`flex items-center justify-between px-8 py-6 rounded-[2rem] border-2 text-left font-bold text-lg transition-all ${stateClass}`}
                >
                  <span className="flex-1">{option}</span>
                  {icon}
                </button>
              );
            })}
          </div>
        </div>

        {showExplanation && (
          <div className={`${cardClass} p-10 rounded-[3rem] border animate-in slide-in-from-top-6 space-y-6`}>
            <div className="flex items-center gap-3 text-yellow-500 font-black text-base uppercase tracking-widest">
              <BrainCircuit size={24} />
              Penjelasan Tutor:
            </div>
            <div className={`${isDarkMode ? 'text-zinc-300' : 'text-slate-600'} text-lg leading-relaxed prose ${isDarkMode ? 'prose-invert' : 'prose-slate'} prose-yellow font-medium`}>
              {q.explanation}
            </div>
            <button
              onClick={nextQuestion}
              className="w-full mt-6 py-5 bg-yellow-400 text-black rounded-3xl font-black text-xl flex items-center justify-center gap-4 hover:bg-yellow-300 transition-all shadow-xl shadow-yellow-400/20"
            >
              {currentIndex < questions.length - 1 ? 'SOAL BERIKUTNYA' : 'LIHAT HASIL AKHIR'}
              <ChevronRight size={24} />
            </button>
          </div>
        )}
      </div>
    );
  }

  if (step === 'result') {
    const percentage = (score / questions.length) * 100;
    return (
      <div className={`max-w-md mx-auto p-12 text-center space-y-10 animate-in zoom-in duration-700 h-full flex flex-col justify-center transition-colors duration-500 ${isDarkMode ? 'bg-black' : 'bg-slate-50'}`}>
        <div className="relative inline-block mx-auto">
          <div className={`w-48 h-48 rounded-full border-[10px] ${isDarkMode ? 'border-zinc-900' : 'border-slate-200'} flex items-center justify-center relative overflow-hidden`}>
             <div className="absolute inset-0 bg-yellow-400 transition-all duration-1000" style={{ transform: `translateY(${100 - percentage}%)` }}></div>
             <span className={`text-6xl font-black z-10 ${percentage > 50 ? 'text-black' : textClass}`}>{Math.round(percentage)}%</span>
          </div>
          <div className="absolute -bottom-4 -right-4 bg-yellow-400 rounded-[1.5rem] p-3 shadow-2xl animate-bounce">
            <Award className="text-black" size={48} />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className={`text-4xl font-black ${textClass} tracking-tighter uppercase`}>LATIHAN SELESAI!</h2>
          <p className={`${subtextClass} font-medium text-lg`}>
            Jawaban benar: <span className="text-yellow-500 font-black">{score}</span> / {questions.length}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <button
            onClick={() => setStep('setup')}
            className={`flex flex-col items-center justify-center p-8 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'} border transition-all rounded-[2.5rem] gap-3 text-zinc-500 hover:text-yellow-500 group`}
          >
            <RefreshCcw size={32} className="group-hover:rotate-180 transition-transform duration-700" />
            <span className="text-[10px] font-black uppercase tracking-widest">Ulang Lagi</span>
          </button>
          <button
            onClick={onBack}
            className="flex flex-col items-center justify-center p-8 bg-yellow-400 text-black rounded-[2.5rem] transition-all shadow-2xl shadow-yellow-400/20 gap-3 group"
          >
            <ArrowLeft size={32} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-widest">Balik Chat</span>
          </button>
        </div>
      </div>
    );
  }
  return null;
};

export default PracticeMode;
