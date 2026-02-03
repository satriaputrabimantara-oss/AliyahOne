
import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Calculator, 
  Atom, 
  History as HistoryIcon, 
  TrendingUp, 
  Languages, 
  Sparkles,
  MessageCircle,
  ExternalLink,
  ChevronLeft,
  ArrowRight,
  User,
  BrainCircuit,
  Flame,
  Timer,
  Trophy,
  Target,
  Zap,
  CheckCircle,
  ChevronDown,
  X,
  LayoutDashboard,
  Settings,
  Trash2,
  RefreshCw,
  MoreVertical,
  Bell,
  Menu,
  Sun,
  Moon,
  Loader2
} from 'lucide-react';
import { Subject, Message, ChatSession, UserStats, Mission, AppNotification } from './types';
import { GeminiService } from './services/geminiService';
import ChatInput from './components/ChatInput';
import PracticeMode from './components/PracticeMode';

// Replace this URL with your actual logo image path
const LOGO_URL = "https://img.icons8.com/fluency/96/learning.png";

const SUBJECTS: Array<{ id: Subject; icon: React.ReactNode; color: string }> = [
  { id: 'General', icon: <Sparkles size={20} />, color: 'bg-yellow-400 text-black' },
  { id: 'Mathematics', icon: <Calculator size={20} />, color: 'bg-yellow-400 text-black' },
  { id: 'Physics', icon: <Atom size={20} />, color: 'bg-yellow-400 text-black' },
  { id: 'Biology', icon: <BookOpen size={20} />, color: 'bg-yellow-400 text-black' },
  { id: 'History', icon: <HistoryIcon size={20} />, color: 'bg-yellow-400 text-black' },
  { id: 'Economics', icon: <TrendingUp size={20} />, color: 'bg-yellow-400 text-black' },
  { id: 'English', icon: <Languages size={20} />, color: 'bg-yellow-400 text-black' },
];

const INITIAL_STATS: UserStats = {
  xp: 0,
  level: 1,
  streak: 1,
  lastActiveDate: new Date().toISOString().split('T')[0],
  totalTimeToday: 0,
  messagesSentToday: 0,
  quizzesDoneToday: 0,
  completedMissionsToday: []
};

const THINKING_MESSAGES = [
  "Sedang menganalisis...",
  "Mencari referensi terbaik...",
  "Menyusun penjelasan...",
  "Hampir siap...",
  "Sedang berpikir..."
];

const geminiService = new GeminiService();

const App: React.FC = () => {
  const [userName, setUserName] = useState<string>('');
  const [tempName, setTempName] = useState<string>('');
  const [isOnboarding, setIsOnboarding] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [selectedSubject, setSelectedSubject] = useState<Subject>('General');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [thinkingText, setThinkingText] = useState(THINKING_MESSAGES[0]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSubjectMenuOpen, setIsSubjectMenuOpen] = useState(false);
  const [view, setView] = useState<'chat' | 'practice' | 'dashboard' | 'settings'>('chat');
  const [stats, setStats] = useState<UserStats>(INITIAL_STATS);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showLevelUp, setShowLevelUp] = useState<number | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const subjectMenuRef = useRef<HTMLDivElement>(null);

  // Load Persistence
  useEffect(() => {
    const savedName = localStorage.getItem('aliyahone_user_name');
    const savedStats = localStorage.getItem('aliyahone_user_stats');
    const savedTheme = localStorage.getItem('aliyahone_theme');
    
    if (savedName) {
      setUserName(savedName);
      setTempName(savedName);
      setIsOnboarding(false);
    }
    
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
    }
    
    if (savedStats) {
      const parsedStats = JSON.parse(savedStats);
      const today = new Date().toISOString().split('T')[0];
      if (parsedStats.lastActiveDate !== today) {
        const lastDate = new Date(parsedStats.lastActiveDate);
        const currentDate = new Date(today);
        const diffDays = Math.ceil(Math.abs(currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        setStats({
          ...parsedStats,
          streak: diffDays === 1 ? parsedStats.streak + 1 : (diffDays > 1 ? 1 : parsedStats.streak),
          lastActiveDate: today,
          totalTimeToday: 0,
          messagesSentToday: 0,
          quizzesDoneToday: 0,
          completedMissionsToday: []
        });
      } else {
        setStats(parsedStats);
      }
    }
  }, []);

  useEffect(() => {
    if (userName) localStorage.setItem('aliyahone_user_name', userName);
    localStorage.setItem('aliyahone_user_stats', JSON.stringify(stats));
    localStorage.setItem('aliyahone_theme', isDarkMode ? 'dark' : 'light');
  }, [stats, userName, isDarkMode]);

  // Handle Dynamic Thinking Message
  useEffect(() => {
    let interval: any;
    if (isLoading) {
      let idx = 0;
      interval = setInterval(() => {
        idx = (idx + 1) % THINKING_MESSAGES.length;
        setThinkingText(THINKING_MESSAGES[idx]);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Auto-scroll logic
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isTyping]);

  // Timer & Missions
  useEffect(() => {
    const timer = setInterval(() => {
      setStats(prev => ({ ...prev, totalTimeToday: prev.totalTimeToday + 1 }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const missionsList: Mission[] = [
      { id: '1', title: 'Tanya Tutor', description: '', target: 5, current: stats.messagesSentToday, rewardXP: 50, completed: stats.messagesSentToday >= 5 },
      { id: '2', title: 'Asah Otak', description: '', target: 1, current: stats.quizzesDoneToday, rewardXP: 100, completed: stats.quizzesDoneToday >= 1 },
      { id: '3', title: 'Dedikasi', description: '', target: 15, current: Math.floor(stats.totalTimeToday / 60), rewardXP: 75, completed: stats.totalTimeToday >= 15 * 60 }
    ];
    missionsList.forEach(m => {
      if (m.completed && !stats.completedMissionsToday.includes(m.id)) {
        awardXP(m.rewardXP, `Misi Selesai: ${m.title}`);
        setStats(prev => ({ ...prev, completedMissionsToday: [...prev.completedMissionsToday, m.id] }));
      }
    });
  }, [stats.messagesSentToday, stats.quizzesDoneToday, stats.totalTimeToday]);

  const addNotification = (message: string, type: 'xp' | 'mission' | 'level', val?: number) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type, val }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  };

  const awardXP = (amount: number, reason?: string) => {
    if (reason) addNotification(reason, 'xp', amount);
    setStats(prev => {
      let newXP = prev.xp + amount;
      let newLevel = prev.level;
      const nextLevelThreshold = prev.level * 500;
      if (newXP >= nextLevelThreshold) {
        newXP -= nextLevelThreshold;
        newLevel += 1;
        setTimeout(() => setShowLevelUp(newLevel), 500);
      }
      return { ...prev, xp: newXP, level: newLevel };
    });
  };

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim()) {
      setUserName(tempName.trim());
      localStorage.setItem('aliyahone_user_name', tempName.trim());
      setIsOnboarding(false);
    }
  };

  const simulateTyping = async (fullText: string, sources?: any[]) => {
    setIsTyping(true);
    const id = (Date.now() + 1).toString();
    
    setMessages(prev => [...prev, { 
      id, role: 'model', text: "", timestamp: new Date() 
    }]);

    const words = fullText.split(' ');
    let currentText = "";
    
    for (let i = 0; i < words.length; i++) {
      currentText += (i === 0 ? "" : " ") + words[i];
      setMessages(prev => prev.map(m => m.id === id ? { ...m, text: currentText } : m));
      const delay = Math.random() * 50 + 20; 
      await new Promise(resolve => setTimeout(resolve, delay));
    }

    if (sources && sources.length > 0) {
      setMessages(prev => prev.map(m => m.id === id ? { ...m, groundingSources: sources } : m));
    }
    
    setIsTyping(false);
  };

  const handleSendMessage = async (text: string, image?: string) => {
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text, image, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    awardXP(10);
    setStats(prev => ({ ...prev, messagesSentToday: prev.messagesSentToday + 1 }));
    
    try {
      const historyFormatted = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      const response = await geminiService.sendMessage(text, selectedSubject, historyFormatted, image);
      setIsLoading(false);
      await simulateTyping(response.text, response.groundingSources);
    } catch (error) {
      setIsLoading(false);
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), role: 'model', text: "Gagal terhubung. Coba lagi ya!", timestamp: new Date() 
      }]);
    }
  };

  const handleResetData = () => {
    if (confirm("Apakah kamu yakin ingin meriset seluruh data?")) {
      setStats(INITIAL_STATS);
      addNotification("Data Statistik Direset", "mission");
    }
  };

  const handleClearHistory = () => {
    if (confirm("Hapus semua percakapan chat?")) {
      setMessages([]);
      addNotification("Riwayat Chat Dihapus", "mission");
    }
  };

  const currentSubjectInfo = SUBJECTS.find(s => s.id === selectedSubject) || SUBJECTS[0];
  const missions: Mission[] = [
    { id: '1', title: 'Tanya Tutor', description: 'Kirim 5 pesan hari ini', target: 5, current: stats.messagesSentToday, rewardXP: 50, completed: stats.messagesSentToday >= 5 },
    { id: '2', title: 'Asah Otak', description: 'Selesaikan 1 sesi kuis', target: 1, current: stats.quizzesDoneToday, rewardXP: 100, completed: stats.quizzesDoneToday >= 1 },
    { id: '3', title: 'Dedikasi', description: 'Belajar selama 15 menit', target: 15, current: Math.floor(stats.totalTimeToday / 60), rewardXP: 75, completed: stats.totalTimeToday >= 15 * 60 }
  ];

  // UI Theme Constants
  const themeClasses = {
    bg: isDarkMode ? 'bg-black' : 'bg-slate-50',
    headerBg: isDarkMode ? 'bg-black/80' : 'bg-white/90',
    sidebarBg: isDarkMode ? 'bg-zinc-950' : 'bg-white',
    cardBg: isDarkMode ? 'bg-zinc-900' : 'bg-white',
    text: isDarkMode ? 'text-white' : 'text-slate-900',
    subtext: isDarkMode ? 'text-zinc-500' : 'text-slate-500',
    border: isDarkMode ? 'border-zinc-800' : 'border-slate-200',
    navActive: isDarkMode ? 'bg-yellow-400 text-black' : 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20',
    navInactive: isDarkMode ? 'text-zinc-500 hover:text-white hover:bg-zinc-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100',
    aiBubble: isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-white border-slate-200 text-slate-800',
    userBubble: 'bg-yellow-400 text-black font-bold shadow-xl shadow-yellow-400/10'
  };

  if (isOnboarding) {
    return (
      <div className={`h-screen w-full flex items-center justify-center p-6 overflow-hidden transition-colors duration-500 ${themeClasses.bg}`}>
        <div className="absolute inset-0 opacity-20 overflow-hidden">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-yellow-400/20 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-yellow-400/10 rounded-full blur-[120px]"></div>
        </div>
        <div className={`relative z-10 w-full max-w-md ${themeClasses.cardBg} border ${themeClasses.border} rounded-[3rem] shadow-2xl p-10 transform transition-all animate-in fade-in zoom-in duration-700`}>
          <div className="flex flex-col items-center text-center space-y-8">
            <div className="bg-yellow-400 w-24 h-24 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-yellow-400/20 rotate-6 group hover:rotate-0 transition-transform duration-500 overflow-hidden">
              <img src={LOGO_URL} alt="AliyahOne Logo" className="w-16 h-16 object-contain -rotate-6 group-hover:rotate-0 transition-transform" />
            </div>
            <div className="space-y-3">
              <h1 className={`text-4xl font-black ${themeClasses.text} tracking-tighter`}>AliyahOne <span className="text-yellow-400">AI</span></h1>
              <p className={themeClasses.subtext}>Asisten belajar cerdas masa depan SMA.</p>
            </div>
            <form onSubmit={handleStart} className="w-full space-y-6">
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black text-yellow-400 uppercase tracking-widest px-1">Siapa namamu?</label>
                <div className="relative group">
                  <div className={`absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'} group-focus-within:text-yellow-400 transition-colors`}>
                    <User size={20} />
                  </div>
                  <input 
                    type="text" 
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    placeholder="Nama keren kamu..."
                    className={`w-full pl-14 pr-5 py-5 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} border-2 border-transparent focus:border-yellow-400 ${isDarkMode ? 'focus:bg-zinc-900 text-white' : 'focus:bg-white text-slate-900'} rounded-3xl outline-none transition-all text-lg font-bold placeholder-zinc-500`}
                    autoFocus
                  />
                </div>
              </div>
              <button 
                type="submit"
                disabled={!tempName.trim()}
                className={`w-full py-5 rounded-3xl flex items-center justify-center gap-3 text-lg font-black transition-all duration-300 ${
                  tempName.trim() 
                    ? 'bg-yellow-400 text-black hover:bg-yellow-300 shadow-xl shadow-yellow-400/20 active:scale-95' 
                    : `${isDarkMode ? 'bg-zinc-800 text-zinc-600' : 'bg-slate-200 text-slate-400'} cursor-not-allowed`
                }`}
              >
                Mulai Belajar
                <ArrowRight size={20} />
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen ${themeClasses.bg} ${themeClasses.text} overflow-hidden font-sans transition-colors duration-500`}>
      {/* Notifications */}
      <div className="fixed top-6 right-6 z-[100] flex flex-col items-end gap-3 pointer-events-none">
        {notifications.map(n => (
          <div key={n.id} className={`${themeClasses.cardBg} border-2 border-yellow-400/50 p-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-right-8 fade-in pointer-events-auto`}>
            <div className="p-2 bg-yellow-400 rounded-xl text-black">
              {n.type === 'xp' ? <Zap size={20} fill="currentColor" /> : <Target size={20} />}
            </div>
            <div>
              <p className={`text-[10px] font-black ${themeClasses.subtext} uppercase tracking-tighter`}>{n.message}</p>
              {n.val && <p className="text-sm font-black text-yellow-400">+{n.val} XP</p>}
            </div>
          </div>
        ))}
      </div>

      {/* Level Up Overlay */}
      {showLevelUp !== null && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-500">
          <div className={`${themeClasses.cardBg} border-2 border-yellow-400 rounded-[3.5rem] p-12 max-w-sm w-full text-center space-y-8 shadow-[0_0_50px_rgba(250,204,21,0.2)] relative overflow-hidden animate-in zoom-in duration-500`}>
            <div className="relative">
              <div className="w-32 h-32 bg-yellow-400 rounded-[2.5rem] mx-auto flex items-center justify-center shadow-2xl shadow-yellow-400/40 animate-bounce">
                <Trophy size={64} className="text-black" />
              </div>
              <div className="mt-8 space-y-2">
                <h2 className={`text-5xl font-black ${themeClasses.text} tracking-tighter`}>LEVEL UP!</h2>
                <p className="text-yellow-400 font-black uppercase tracking-[0.2em] text-xs">Sekarang Kamu Level {showLevelUp}</p>
              </div>
              <p className={`${themeClasses.subtext} font-medium leading-relaxed mt-4`}>Pencapaian luar biasa! Kamu semakin dekat menjadi <span className="text-yellow-400 font-black">Elite Student</span>.</p>
              <button onClick={() => setShowLevelUp(null)} className="w-full mt-8 py-5 bg-yellow-400 text-black rounded-3xl font-black text-lg shadow-lg hover:bg-yellow-300 active:scale-95 transition-all">Lanjut Berjuang</button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[40]" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`${themeClasses.sidebarBg} border-r ${themeClasses.border} fixed inset-y-0 left-0 z-[50] transform transition-all duration-500 ease-in-out flex flex-col shadow-2xl ${isSidebarOpen ? 'w-80 translate-x-0' : 'w-0 -translate-x-full overflow-hidden'}`}>
        <div className={`p-8 border-b ${themeClasses.border} flex items-center justify-between min-w-[320px]`}>
          <div className="flex items-center gap-4">
            <div className="bg-yellow-400 p-2 rounded-2xl text-black shadow-lg shadow-yellow-400/20">
              <img src={LOGO_URL} alt="Logo" className="w-8 h-8 object-contain" />
            </div>
            <h1 className={`font-black text-2xl tracking-tighter ${themeClasses.text}`}>Aliyah<span className="text-yellow-400">One</span></h1>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className={`p-2 hover:${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} rounded-xl ${themeClasses.subtext} transition-colors`}><X size={24} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-3 min-w-[320px]">
          <button onClick={() => { setView('chat'); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-4 py-4 px-5 rounded-[1.5rem] font-black transition-all ${view === 'chat' ? themeClasses.navActive : themeClasses.navInactive}`}>
            <MessageCircle size={22} /> AI Tutor Chat
          </button>
          <button onClick={() => { setView('practice'); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-4 py-4 px-5 rounded-[1.5rem] font-black transition-all ${view === 'practice' ? themeClasses.navActive : themeClasses.navInactive}`}>
            <BrainCircuit size={22} /> Latihan Soal
          </button>
          <button onClick={() => { setView('dashboard'); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-4 py-4 px-5 rounded-[1.5rem] font-black transition-all ${view === 'dashboard' ? themeClasses.navActive : themeClasses.navInactive}`}>
            <LayoutDashboard size={22} /> Dashboard
          </button>
          <button onClick={() => { setView('settings'); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-4 py-4 px-5 rounded-[1.5rem] font-black transition-all ${view === 'settings' ? themeClasses.navActive : themeClasses.navInactive}`}>
            <Settings size={22} /> Pengaturan
          </button>
          
          <div className={`pt-8 mt-8 border-t ${themeClasses.border} space-y-8`}>
             <div className="px-2 space-y-6">
                <div className={`${isDarkMode ? 'bg-zinc-900' : 'bg-white'} p-4 rounded-3xl border ${themeClasses.border} flex items-center justify-between shadow-sm`}>
                  <div className="flex items-center gap-3 text-sm font-black text-yellow-400"><Flame size={20} fill="currentColor" /><span>Streak</span></div>
                  <span className={`text-lg font-black ${themeClasses.text}`}>{stats.streak}D</span>
                </div>
                <div className="space-y-3">
                  <div className={`flex justify-between text-[10px] font-black ${themeClasses.subtext} uppercase tracking-[0.2em]`}><span>Lv. {stats.level}</span><span>{stats.xp} XP</span></div>
                  <div className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-slate-100 border-slate-200'} w-full h-3 rounded-full overflow-hidden p-0.5 border`}>
                      <div className="h-full bg-yellow-400 rounded-full transition-all duration-700 shadow-[0_0_10px_rgba(250,204,21,0.5)]" style={{ width: `${(stats.xp / (stats.level * 500)) * 100}%` }}></div>
                  </div>
                </div>
             </div>
          </div>
        </div>
        <div className={`p-6 border-t ${themeClasses.border} min-w-[320px]`}>
          <div className={`flex items-center gap-4 p-4 rounded-3xl ${isDarkMode ? 'bg-zinc-900' : 'bg-slate-100'} border ${themeClasses.border}`}>
            <div className="w-12 h-12 rounded-2xl bg-yellow-400 flex items-center justify-center text-black font-black text-xl shadow-lg">{userName.charAt(0)}</div>
            <div className="flex-1 truncate">
              <div className={`text-sm font-black ${themeClasses.text}`}>{userName}</div>
              <div className="text-[10px] text-yellow-400 font-bold uppercase tracking-widest">Premium Student</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 flex flex-col h-full relative transition-all duration-500 overflow-y-auto ${themeClasses.bg}`}>
        {view === 'chat' && (
          <>
            <header className={`${themeClasses.headerBg} backdrop-blur-xl border-b ${themeClasses.border} sticky top-0 z-20 p-5 sm:px-8 flex items-center justify-between`}>
              <div className="flex items-center gap-4">
                 <button onClick={() => setIsSidebarOpen(true)} className={`${isDarkMode ? 'bg-zinc-900 hover:bg-zinc-800' : 'bg-white hover:bg-slate-50'} p-3 rounded-2xl text-yellow-400 border ${themeClasses.border} transition-all active:scale-95`}><Menu size={24} /></button>
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center text-black shadow-[0_0_15px_rgba(250,204,21,0.3)]">
                      <img src={LOGO_URL} alt="Logo" className="w-6 h-6 object-contain" />
                    </div>
                    <div className="hidden xs:block">
                      <h2 className={`text-lg font-black ${themeClasses.text} tracking-tight leading-none`}>AliyahOne <span className="text-yellow-400">AI</span></h2>
                      <p className={`text-[10px] ${themeClasses.subtext} font-black uppercase tracking-widest mt-1`}>Virtual High School Tutor</p>
                    </div>
                 </div>
              </div>

              <div className="flex items-center gap-3">
                <button 
                  onClick={toggleTheme}
                  className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-yellow-400' : 'bg-white border-slate-200 text-slate-400 hover:text-yellow-400'} p-3 border rounded-2xl transition-all active:scale-90`}
                >
                  {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                <div className="relative" ref={subjectMenuRef}>
                  <button 
                    onClick={() => setIsSubjectMenuOpen(!isSubjectMenuOpen)}
                    className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'} flex items-center gap-3 px-5 py-3 border rounded-2xl transition-all active:scale-95`}
                  >
                    <div className={`p-1.5 rounded-lg ${currentSubjectInfo.color}`}>
                      {React.cloneElement(currentSubjectInfo.icon as React.ReactElement, { size: 16 })}
                    </div>
                    <span className={`text-xs font-black ${themeClasses.text} hidden sm:block`}>{currentSubjectInfo.id}</span>
                    <ChevronDown size={16} className={`text-yellow-400 transition-transform duration-300 ${isSubjectMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isSubjectMenuOpen && (
                    <div className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'} absolute top-full right-0 mt-3 w-64 border-2 rounded-[2rem] shadow-2xl p-2 z-[60] animate-in fade-in slide-in-from-top-3`}>
                      <div className={`px-5 py-4 border-b ${themeClasses.border} mb-2`}>
                        <p className="text-[10px] font-black text-yellow-400 uppercase tracking-widest">Pilih Subjek Belajar</p>
                      </div>
                      <div className="space-y-1 max-h-[60vh] overflow-y-auto scrollbar-hide">
                        {SUBJECTS.map(sub => (
                          <button 
                            key={sub.id} 
                            onClick={() => { setSelectedSubject(sub.id); setIsSubjectMenuOpen(false); }}
                            className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${selectedSubject === sub.id ? 'bg-yellow-400 text-black' : `${isDarkMode ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}`}
                          >
                            <div className={`p-2 rounded-xl ${selectedSubject === sub.id ? 'bg-black/10' : sub.color}`}>
                              {React.cloneElement(sub.icon as React.ReactElement, { size: 18 })}
                            </div>
                            <span className="text-sm font-black">{sub.id}</span>
                            {selectedSubject === sub.id && <CheckCircle className="ml-auto" size={16} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </header>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 sm:p-10 space-y-8 scroll-smooth scrollbar-hide">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-12 py-12">
                  <div className="relative">
                    <div className="absolute inset-0 bg-yellow-400 rounded-full blur-[100px] opacity-10 animate-pulse"></div>
                    <div className={`relative w-40 h-40 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'} border-2 rounded-[3rem] rotate-12 flex items-center justify-center shadow-2xl group hover:rotate-0 transition-transform duration-700 overflow-hidden`}>
                      <img src={LOGO_URL} alt="Sparkles" className="w-24 h-24 object-contain" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className={`text-5xl font-black ${themeClasses.text} tracking-tighter leading-tight`}>Halo, <span className="text-yellow-400">{userName}!</span></h3>
                    <p className={`${themeClasses.subtext} leading-relaxed font-medium text-lg`}>AliyahOne siap membantu tugas dan PR-mu. Pilih mata pelajaran di atas untuk memulai!</p>
                  </div>
                  <div className="grid grid-cols-2 gap-6 w-full">
                     <button onClick={() => setView('dashboard')} className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'} p-8 border rounded-[2.5rem] text-left hover:border-yellow-400 transition-all group shadow-xl`}>
                        <Target size={40} className="text-yellow-400 mb-4 group-hover:scale-110 transition-transform" />
                        <div className={`text-base font-black ${themeClasses.text}`}>Misi Harian</div>
                        <div className={`text-[10px] ${themeClasses.subtext} font-bold uppercase tracking-widest mt-1`}>{stats.completedMissionsToday.length}/3 Selesai</div>
                     </button>
                     <button onClick={() => setView('practice')} className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'} p-8 border rounded-[2.5rem] text-left hover:border-yellow-400 transition-all group shadow-xl`}>
                        <BrainCircuit size={40} className="text-yellow-400 mb-4 group-hover:scale-110 transition-transform" />
                        <div className={`text-base font-black ${themeClasses.text}`}>Asah Otak</div>
                        <div className={`text-[10px] ${themeClasses.subtext} font-bold uppercase tracking-widest mt-1`}>Latihan Kurikulum</div>
                     </button>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-3`}>
                    <div className={`flex gap-5 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg border-2 ${msg.role === 'user' ? 'bg-yellow-400 border-yellow-400 text-black font-black' : isDarkMode ? 'bg-zinc-900 border-zinc-800 text-yellow-400' : 'bg-white border-slate-200 text-yellow-500'}`}>
                        {msg.role === 'user' ? userName.charAt(0).toUpperCase() : <img src={LOGO_URL} alt="AI" className="w-8 h-8 object-contain" />}
                      </div>
                      <div className={`space-y-3 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                        <div className={`inline-block px-7 py-5 rounded-[2.5rem] shadow-xl leading-relaxed text-base ${msg.role === 'user' ? themeClasses.userBubble + ' rounded-tr-none' : themeClasses.aiBubble + ' rounded-tl-none'}`}>
                          {msg.image && <img src={msg.image} className="mb-5 max-w-full rounded-3xl border-2 border-black/10" alt="Uploaded" />}
                          <div className={`prose ${isDarkMode ? 'prose-invert' : 'prose-slate'} prose-yellow max-w-none`}>
                            <pre className="whitespace-pre-wrap font-sans leading-relaxed text-sm sm:text-base">
                              {msg.text}
                              {isTyping && msg.id === messages[messages.length-1].id && <span className="inline-block w-2 h-5 bg-yellow-400 ml-1 animate-pulse"></span>}
                            </pre>
                          </div>
                        </div>
                        {msg.groundingSources && msg.groundingSources.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {msg.groundingSources.map((s, i) => (
                              <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 px-4 py-2 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'} border text-yellow-500 rounded-full text-[10px] font-black hover:bg-yellow-400 hover:text-black transition-all shadow-md`}><ExternalLink size={12} />{s.title}</a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
              {isLoading && (
                <div className="flex gap-5 animate-in slide-in-from-bottom-2">
                  <div className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg border-2 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-yellow-400' : 'bg-white border-slate-200 text-yellow-500'}`}>
                    <img src={LOGO_URL} alt="AI Thinking" className="w-8 h-8 object-contain animate-bounce" />
                  </div>
                  <div className="space-y-2">
                    <div className={`${themeClasses.aiBubble} px-7 py-5 rounded-[2.5rem] rounded-tl-none flex items-center gap-3`}>
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce delay-75"></div>
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce delay-150"></div>
                      </div>
                      <span className="text-xs font-black uppercase tracking-widest text-yellow-400">{thinkingText}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className={`sticky bottom-0 ${isDarkMode ? 'bg-black/80' : 'bg-slate-50/80'} backdrop-blur-xl px-5 pb-6 pt-2 z-30`}>
              <div className="max-w-4xl mx-auto">
                <ChatInput 
                  onSend={handleSendMessage} 
                  disabled={isLoading || isTyping}
                  isDarkMode={isDarkMode}
                />
              </div>
            </div>
          </>
        )}

        {view === 'practice' && (
          <div className={`flex-1 ${themeClasses.bg}`}>
            <PracticeMode 
              geminiService={geminiService} 
              onBack={() => setView('chat')} 
              isDarkMode={isDarkMode}
              onComplete={() => { setStats(prev => ({ ...prev, quizzesDoneToday: prev.quizzesDoneToday + 1 })); awardXP(100, "Kuis Selesai!"); }} 
            />
          </div>
        )}

        {view === 'dashboard' && (
          <div className={`p-6 sm:p-12 space-y-12 animate-in fade-in slide-in-from-bottom-5 duration-700 max-w-6xl mx-auto w-full`}>
             <div className="flex items-center gap-5 mb-6">
               <button onClick={() => setIsSidebarOpen(true)} className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'} p-3.5 border rounded-2xl text-yellow-400 hover:border-yellow-400/50 transition-all`}><MoreVertical size={28} /></button>
               <h1 className={`text-5xl font-black ${themeClasses.text} tracking-tighter`}>Dashboard <span className="text-yellow-400">Pro</span></h1>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Level Card */}
                <div className="p-10 bg-yellow-400 rounded-[3rem] text-black shadow-2xl relative overflow-hidden group transition-all duration-500">
                   <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:scale-125 transition-transform duration-700 text-black">
                      <Zap size={180} fill="currentColor" />
                   </div>
                   <div className="relative z-10 space-y-10">
                      <div className="inline-flex px-5 py-2 bg-black/10 rounded-full text-xs font-black uppercase tracking-widest backdrop-blur-md">Level Mastery</div>
                      <div className="flex items-end justify-between">
                         <div className="text-8xl font-black tracking-tighter leading-none">{stats.level}</div>
                         <div className="text-right">
                            <div className="text-[10px] font-black opacity-60 uppercase tracking-widest">Total XP</div>
                            <div className="text-3xl font-black">{(stats.level - 1) * 500 + stats.xp}</div>
                         </div>
                      </div>
                      <div className="space-y-4">
                         <div className="flex justify-between text-xs font-black uppercase tracking-widest opacity-80"><span>Level {stats.level + 1}</span><span>{stats.xp} / {stats.level * 500}</span></div>
                         <div className="w-full h-4 bg-black/10 rounded-full overflow-hidden p-1 shadow-inner">
                            <div className="h-full bg-black rounded-full transition-all duration-1000" style={{ width: `${Math.min((stats.xp / (stats.level * 500)) * 100, 100)}%` }}></div>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Streak Card */}
                <div className={`${themeClasses.cardBg} border-2 ${themeClasses.border} p-10 rounded-[3rem] shadow-xl relative group overflow-hidden transition-all duration-500`}>
                   <Flame className={`absolute -right-8 -bottom-8 ${isDarkMode ? 'text-yellow-400/10' : 'text-yellow-400/5'} group-hover:scale-110 transition-transform duration-1000`} size={200} fill="currentColor" />
                   <div className="relative z-10 flex flex-col justify-between h-full space-y-10">
                      <div className="space-y-2">
                        <h3 className={`text-2xl font-black ${themeClasses.text} tracking-tight uppercase`}>Daily Streak</h3>
                        <p className={`${themeClasses.subtext} font-medium`}>Jaga api belajarmu tetap menyala!</p>
                      </div>
                      <div className="flex items-center gap-6">
                         <div className={`${isDarkMode ? 'bg-black border-zinc-800' : 'bg-slate-50 border-slate-200'} w-28 h-28 rounded-[2.5rem] flex items-center justify-center text-yellow-400 shadow-2xl border-2`}>
                            <Flame size={64} fill="currentColor" />
                         </div>
                         <div>
                            <div className={`text-6xl font-black ${themeClasses.text} tracking-tighter`}>{stats.streak}</div>
                            <div className={`text-xs font-black ${themeClasses.subtext} uppercase tracking-widest`}>Hari Berturut</div>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Time Card */}
                <div className={`${themeClasses.cardBg} border-2 ${themeClasses.border} p-10 rounded-[3rem] shadow-xl relative group overflow-hidden transition-all duration-500`}>
                   <Timer className={`absolute -right-8 -bottom-8 ${isDarkMode ? 'text-yellow-400/10' : 'text-yellow-400/5'} group-hover:scale-110 transition-transform duration-1000`} size={200} />
                   <div className="relative z-10 flex flex-col justify-between h-full space-y-10">
                      <div className="space-y-2">
                        <h3 className={`text-2xl font-black ${themeClasses.text} tracking-tight uppercase`}>Belajar Hari Ini</h3>
                        <p className={`${themeClasses.subtext} font-medium`}>Progress waktu belajar harian.</p>
                      </div>
                      <div className="flex items-center gap-6">
                         <div className={`${isDarkMode ? 'bg-black border-zinc-800' : 'bg-slate-50 border-slate-200'} w-28 h-28 rounded-[2.5rem] flex items-center justify-center text-yellow-400 shadow-2xl border-2`}>
                            <Timer size={64} />
                         </div>
                         <div>
                            <div className={`text-6xl font-black ${themeClasses.text} tracking-tighter`}>{Math.floor(stats.totalTimeToday / 60)}</div>
                            <div className={`text-xs font-black ${themeClasses.subtext} uppercase tracking-widest`}>Menit Aktif</div>
                         </div>
                      </div>
                   </div>
                </div>
             </div>

             <div className="space-y-8">
                <h3 className={`text-3xl font-black ${themeClasses.text} flex items-center gap-4`}>
                  <Target className="text-yellow-400" size={36} />
                  Misi Harian
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   {missions.map(m => (
                      <div key={m.id} className={`p-10 rounded-[3rem] border-2 transition-all duration-500 relative overflow-hidden group ${m.completed ? `${isDarkMode ? 'bg-zinc-900 border-yellow-400' : 'bg-yellow-50/50 border-yellow-400'} shadow-yellow-400/10` : `${themeClasses.cardBg} ${themeClasses.border} hover:border-yellow-400/50`}`}>
                         <div className="relative z-10 space-y-8">
                            <div className="flex justify-between items-start">
                               <div className={`p-5 rounded-[1.5rem] shadow-lg ${m.completed ? 'bg-yellow-400 text-black shadow-yellow-400/30' : `${isDarkMode ? 'bg-black' : 'bg-slate-100'} text-yellow-500 border ${themeClasses.border}`}`}>
                                  {m.id === '1' ? <MessageCircle size={28} /> : m.id === '2' ? <BrainCircuit size={28} /> : <Timer size={28} />}
                               </div>
                               <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] ${m.completed ? `${isDarkMode ? 'bg-yellow-400/20 text-yellow-400' : 'bg-yellow-400/10 text-yellow-600'}` : `${isDarkMode ? 'bg-zinc-800 text-zinc-500' : 'bg-slate-200 text-slate-500'}`}`}>
                                  {m.completed ? 'CLAIMED' : `+${m.rewardXP} XP`}
                               </div>
                            </div>
                            <div>
                               <h4 className={`text-xl font-black ${m.completed ? themeClasses.text : themeClasses.subtext}`}>{m.title}</h4>
                               <p className={`text-xs ${themeClasses.subtext} font-bold uppercase tracking-widest mt-2`}>{m.description}</p>
                            </div>
                            <div className="space-y-3">
                               <div className={`flex justify-between text-[10px] font-black uppercase tracking-[0.2em]`}>
                                  <span className={m.completed ? 'text-yellow-500' : themeClasses.subtext}>{m.completed ? 'COMPLETED' : 'IN PROGRESS'}</span>
                                  <span className={themeClasses.text}>{m.current} / {m.target}</span>
                               </div>
                               <div className={`${isDarkMode ? 'bg-black border-zinc-800' : 'bg-slate-100 border-slate-200'} w-full h-3 rounded-full overflow-hidden p-1 border shadow-inner`}>
                                  <div className={`h-full transition-all duration-1000 rounded-full ${m.completed ? 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : isDarkMode ? 'bg-zinc-700' : 'bg-slate-300'}`} style={{ width: `${Math.min((m.current / m.target) * 100, 100)}%` }}></div>
                               </div>
                            </div>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        )}

        {view === 'settings' && (
          <div className="p-6 sm:p-12 space-y-12 animate-in fade-in slide-in-from-bottom-5 duration-700 max-w-4xl mx-auto w-full">
            <div className="flex items-center gap-5 mb-6">
               <button onClick={() => setIsSidebarOpen(true)} className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-sm'} p-3.5 border rounded-2xl text-yellow-400 hover:border-yellow-400/50 transition-all`}><MoreVertical size={28} /></button>
               <h1 className={`text-5xl font-black ${themeClasses.text} tracking-tighter`}>Setting <span className="text-yellow-400">Box</span></h1>
            </div>

            <div className="grid gap-8">
              {/* Profile Card */}
              <div className={`${themeClasses.cardBg} p-10 border ${themeClasses.border} rounded-[3rem] space-y-8 shadow-xl transition-all duration-500`}>
                <div className="flex items-center gap-5 text-yellow-400">
                  <User size={32} />
                  <h3 className={`text-2xl font-black uppercase tracking-tight ${themeClasses.text}`}>Profil Kamu</h3>
                </div>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className={`text-[10px] font-black ${themeClasses.subtext} uppercase tracking-widest px-1`}>Ganti Nama Panggilan</label>
                    <div className="flex gap-3">
                      <input 
                        type="text" 
                        value={tempName}
                        onChange={(e) => setTempName(e.target.value)}
                        className={`flex-1 px-6 py-4 ${isDarkMode ? 'bg-black' : 'bg-slate-100'} border-2 ${themeClasses.border} focus:border-yellow-400 ${isDarkMode ? 'focus:bg-zinc-900 text-white' : 'focus:bg-white text-slate-900'} rounded-2xl outline-none transition-all font-bold placeholder-zinc-700`}
                      />
                      <button 
                        onClick={() => { setUserName(tempName); addNotification("Profil Diperbarui", "mission"); }}
                        className="px-8 py-4 bg-yellow-400 text-black rounded-2xl font-black shadow-lg hover:bg-yellow-300 transition-all active:scale-95"
                      >
                        Simpan
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Management */}
              <div className={`${themeClasses.cardBg} p-10 border ${themeClasses.border} rounded-[3rem] space-y-8 shadow-xl transition-all duration-500`}>
                <div className="flex items-center gap-5 text-rose-500">
                  <Trash2 size={32} />
                  <h3 className={`text-2xl font-black uppercase tracking-tight ${themeClasses.text}`}>Danger Zone</h3>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <button onClick={handleClearHistory} className={`flex flex-col items-center gap-4 p-8 ${isDarkMode ? 'bg-black border-zinc-800' : 'bg-slate-50 border-slate-200'} border rounded-[2.5rem] ${themeClasses.subtext} hover:text-rose-500 hover:border-rose-500 transition-all group`}>
                    <Trash2 size={40} className="group-hover:scale-110 transition-transform" />
                    <div className="text-center">
                      <div className={`text-base font-black ${themeClasses.text}`}>Hapus History</div>
                      <div className="text-[10px] font-bold uppercase opacity-60 tracking-widest mt-1">Chat akan hilang selamanya</div>
                    </div>
                  </button>
                  <button onClick={handleResetData} className={`flex flex-col items-center gap-4 p-8 ${isDarkMode ? 'bg-black border-zinc-800' : 'bg-slate-50 border-slate-200'} border rounded-[2.5rem] ${themeClasses.subtext} hover:text-yellow-500 hover:border-yellow-400 transition-all group`}>
                    <RefreshCw size={40} className="group-hover:rotate-180 transition-transform duration-700" />
                    <div className="text-center">
                      <div className={`text-base font-black ${themeClasses.text}`}>Reset Statistik</div>
                      <div className="text-[10px] font-bold uppercase opacity-60 tracking-widest mt-1">Level & XP kembali nol</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Version Card */}
              <div className="p-10 bg-yellow-400 rounded-[3rem] text-black space-y-4 relative overflow-hidden shadow-2xl transition-all duration-500">
                <div className="absolute -right-16 -bottom-16 opacity-10 text-black">
                  <img src={LOGO_URL} alt="Bg" className="w-64 h-64 object-contain" />
                </div>
                <div className="relative z-10 flex flex-col sm:flex-row justify-between items-center gap-6">
                  <div className="space-y-2 text-center sm:text-left">
                    <h4 className="text-3xl font-black tracking-tighter">AliyahOne AI v1.7.5</h4>
                    <p className="text-black/60 text-xs font-black uppercase tracking-widest">Brand Experience Reimagined</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
