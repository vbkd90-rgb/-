import React, { useState, useEffect } from 'react';
import { 
  AppView, 
  UserProfile, 
  StudyPoint, 
  QuizQuestion, 
  Subject,
  MistakeRecord,
  GradeLevel
} from './types';
import { 
  generatePreStudyPlan, 
  generateDetailedLearning, 
  generateQuiz, 
  generateReport 
} from './services/geminiService';
import { StudyList } from './components/StudyList';
import { QuizComponent } from './components/QuizComponent';
import { Login } from './components/Login';

// Syllabus Data Mapping (Simulating a database of units per grade)
const SYLLABUS_MAP: Record<string, string[]> = {
  "七年级 (Grade 7)": [
    "Unit 1: My name's Gina. (一般现在时 be动词)",
    "Unit 2: Is this your pencil? (指示代词)",
    "Unit 3: This is my sister. (家庭成员词汇)",
    "Unit 4: Where's my schoolbag? (方位介词)",
    "Unit 7: How much are these socks? (询问价格)"
  ],
  "八年级 (Grade 8)": [
    "Unit 1: Where did you go on vacation? (一般过去时)",
    "Unit 2: How often do you exercise? (频率副词)",
    "Unit 3: I'm more outgoing than my sister. (比较级)",
    "Unit 6: I'm going to study computer science. (将来时)",
    "Unit 8: How do you make a banana milk shake? (祈使句)"
  ],
  "九年级 (Grade 9)": [
    "Unit 1: How can we become good learners? (By doing结构)",
    "Unit 2: I think that mooncakes are delicious. (宾语从句)",
    "Unit 5: What are the shirts made of? (被动语态)",
    "Unit 9: I like music that I can dance to. (定语从句)",
    "Unit 13: We're trying to save the earth! (环保话题)"
  ]
};

const App: React.FC = () => {
  // --- Auth State ---
  const [user, setUser] = useState<UserProfile | null>(null);

  // --- Global View State ---
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [selectedSubject, setSelectedSubject] = useState<Subject>('english');
  const [currentTopic, setCurrentTopic] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // --- Content Data State ---
  const [previewPoints, setPreviewPoints] = useState<StudyPoint[]>([]);
  const [learningPoints, setLearningPoints] = useState<StudyPoint[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [mistakeBook, setMistakeBook] = useState<MistakeRecord[]>([]);
  const [examReport, setExamReport] = useState<string>('');
  
  // --- UI Loading States ---
  const [loading, setLoading] = useState(false);
  const [quizMode, setQuizMode] = useState<'preview' | 'test_mistake' | 'test_full' | null>(null);

  // --- Initialization & Persistence ---
  
  useEffect(() => {
    // Load data from local storage on mount
    const savedUser = localStorage.getItem('polaris_user');
    const savedMistakes = localStorage.getItem('polaris_mistakes');

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      // Set initial topic based on saved grade
      const topics = SYLLABUS_MAP[parsedUser.grade] || SYLLABUS_MAP["八年级 (Grade 8)"];
      setCurrentTopic(topics[0]);
    }
    if (savedMistakes) {
      setMistakeBook(JSON.parse(savedMistakes));
    }
  }, []);

  useEffect(() => {
    // Persist user
    if (user) {
      localStorage.setItem('polaris_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('polaris_user');
    }
  }, [user]);

  useEffect(() => {
    // Persist mistakes
    localStorage.setItem('polaris_mistakes', JSON.stringify(mistakeBook));
  }, [mistakeBook]);

  // --- Handlers: Auth ---

  const handleLogin = (newUser: UserProfile) => {
    setUser(newUser);
    const topics = SYLLABUS_MAP[newUser.grade] || SYLLABUS_MAP["八年级 (Grade 8)"];
    setCurrentTopic(topics[0]);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setPreviewPoints([]);
    setLearningPoints([]);
    setQuizQuestions([]);
    setExamReport('');
    setCurrentView('dashboard');
    localStorage.removeItem('polaris_user');
  };

  // --- Handlers: Dashboard ---

  const handleStartPreview = async () => {
    if (!user) return;
    setLoading(true);
    setCurrentView('preview');
    // We intentionally don't cache previewPoints per topic in this MVP to save complexity, 
    // but in production, we would check if (previewPoints.topic === currentTopic).
    // For now, we regenerate if empty or assume user wants to start fresh.
    if (previewPoints.length === 0) {
      const data = await generatePreStudyPlan(currentTopic, user.grade);
      setPreviewPoints(data);
    }
    setLoading(false);
    setMobileMenuOpen(false);
  };

  const handleStartLearning = async () => {
    if (!user) return;
    setLoading(true);
    setCurrentView('learning');
    if (learningPoints.length === 0) {
      const data = await generateDetailedLearning(currentTopic, user.grade);
      setLearningPoints(data);
    }
    setLoading(false);
    setMobileMenuOpen(false);
  };

  const handleStartReview = () => {
    setCurrentView('review');
    setMobileMenuOpen(false);
  };

  const handleStartTest = () => {
    setCurrentView('test');
    setMobileMenuOpen(false);
  };

  const navigateTo = (view: AppView) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  // --- Handlers: Content Generation ---
  
  const generatePreviewQuiz = async () => {
    setLoading(true);
    const questions = await generateQuiz(currentTopic, 'light', 3);
    setQuizQuestions(questions);
    setQuizMode('preview');
    setLoading(false);
  };

  const generateFullExam = async () => {
    setLoading(true);
    const questions = await generateQuiz(currentTopic, 'full', 10);
    setQuizQuestions(questions);
    setQuizMode('test_full');
    setLoading(false);
  };

  const generateMistakeQuiz = async () => {
    setLoading(true);
    // In a real backend, we'd send the actual mistake IDs. 
    // Here we simulate a targeted quiz.
    const questions = await generateQuiz(currentTopic + " (Weak Points / 易错题)", 'full', 5);
    setQuizQuestions(questions);
    setQuizMode('test_mistake');
    setLoading(false);
  };

  // --- Handlers: Completion ---

  const handleStudyPointToggle = (list: 'preview' | 'learning', id: string) => {
    if (list === 'preview') {
      setPreviewPoints(prev => prev.map(p => p.id === id ? { ...p, completed: !p.completed } : p));
    } else {
      setLearningPoints(prev => prev.map(p => p.id === id ? { ...p, completed: !p.completed } : p));
    }
  };

  const handleQuizComplete = async (result: { score: number; mistakes: QuizQuestion[] }) => {
    // Save new mistakes
    if (result.mistakes.length > 0) {
        const newMistakes = result.mistakes.map(m => ({
            id: `mistake-${Date.now()}-${Math.random()}`,
            question: m,
            dateAdded: new Date().toLocaleDateString(),
            reviewCount: 0,
            mastered: false
        }));
        setMistakeBook(prev => [...newMistakes, ...prev]); // Add to top
    }

    if (quizMode === 'test_full') {
        setLoading(true);
        const report = await generateReport(result.score, quizQuestions.length, result.mistakes);
        setExamReport(report);
        setCurrentView('report');
        setLoading(false);
    } else {
        alert(`完成! 得分: ${result.score}/${quizQuestions.length}`);
        if(quizMode === 'preview') {
            if(confirm("预习测验完成！是否进入正式学习阶段？")) {
                handleStartLearning();
            } else {
                setQuizQuestions([]);
                setQuizMode(null);
            }
        } else {
            setCurrentView('dashboard');
        }
    }
  };

  const handleMasterMistake = (id: string) => {
      setMistakeBook(prev => prev.filter(m => m.id !== id));
  };

  // --- Render Helpers ---

  const SidebarItem = ({ view, icon, label }: { view: AppView, icon: string, label: string }) => (
    <button
      onClick={() => navigateTo(view)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
        currentView === view
          ? 'bg-primary/10 text-primary'
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <span className="text-xl">{icon}</span>
      {label}
    </button>
  );

  // --- Main Render ---

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const currentGradeTopics = SYLLABUS_MAP[user.grade] || SYLLABUS_MAP["八年级 (Grade 8)"];

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-200 z-30 transition-transform duration-300 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static md:block
      `}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">N</div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">北极星智能</h1>
            <button 
                onClick={() => setMobileMenuOpen(false)}
                className="ml-auto md:hidden text-slate-400"
            >
                ✕
            </button>
          </div>
          
          <div className="space-y-2 flex-1 overflow-y-auto">
            <SidebarItem view="dashboard" icon="🏠" label="学习中心" />
            <div className="pt-4 pb-2 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">当前课程</div>
            <SidebarItem view="preview" icon="🔭" label="智能预习" />
            <SidebarItem view="learning" icon="📚" label="正式学习" />
            <SidebarItem view="review" icon="🔄" label="复习巩固" />
            <SidebarItem view="test" icon="📝" label="模拟测验" />
            <div className="pt-4 pb-2 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">个人中心</div>
            <SidebarItem view="mistakes" icon="📒" label="错题本" />
          </div>

          <div className="pt-6 border-t border-slate-100">
             <div className="flex items-center gap-3 mb-4">
               <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold border border-indigo-200">
                 {user.avatar}
               </div>
               <div className="overflow-hidden">
                 <p className="text-sm font-bold text-slate-700 truncate">{user.name}</p>
                 <p className="text-xs text-slate-500 truncate">{user.grade}</p>
               </div>
             </div>
             <button 
                onClick={handleLogout}
                className="w-full py-2 text-xs font-bold text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors text-left px-2"
             >
                退出登录 / Logout
             </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full md:w-auto p-4 md:p-10 overflow-y-auto h-screen">
        {/* Header Mobile Only */}
        <div className="md:hidden flex justify-between items-center mb-6">
             <h1 className="text-xl font-bold text-slate-800">北极星智能</h1>
             <button 
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 bg-white rounded-lg border border-slate-200 text-slate-500 shadow-sm"
             >
                ☰ 菜单
             </button>
        </div>

        {/* View: Dashboard */}
        {currentView === 'dashboard' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <header>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">欢迎回来, {user.name} 👋</h2>
              <p className="text-slate-500">地区: {user.region} | 考纲匹配完成</p>
            </header>

            {/* Subject Selector */}
            <div className="grid grid-cols-3 gap-4">
              {['english', 'math', 'chinese'].map((sub) => (
                <button
                  key={sub}
                  onClick={() => sub === 'english' && setSelectedSubject(sub as Subject)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    selectedSubject === sub
                      ? 'bg-white border-primary ring-2 ring-primary/20 shadow-md'
                      : 'bg-slate-100 border-transparent opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="text-2xl mb-2">{sub === 'english' ? '🔤' : sub === 'math' ? '📐' : '✒️'}</div>
                  <div className="font-bold text-slate-800 capitalize">
                    {sub === 'english' ? 'English (英语)' : sub}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {sub === 'english' ? '进行中' : '即将上线'}
                  </div>
                </button>
              ))}
            </div>

            {/* Topic Selector */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <label className="block text-sm font-bold text-slate-700 mb-3">当前教材单元 (Standard Textbook Units)</label>
                <select 
                  value={currentTopic}
                  onChange={(e) => {
                    setCurrentTopic(e.target.value);
                    // Reset content when topic changes
                    setPreviewPoints([]);
                    setLearningPoints([]);
                  }}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {currentGradeTopics.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
            </div>

            {/* Action Cards */}
            <div className="grid md:grid-cols-2 gap-6">
               <div onClick={handleStartPreview} className="group cursor-pointer bg-gradient-to-br from-sky-500 to-blue-600 p-6 rounded-2xl text-white shadow-lg shadow-sky-200 hover:shadow-xl hover:translate-y-[-2px] transition-all">
                  <div className="flex justify-between items-start mb-8">
                    <span className="bg-white/20 p-2 rounded-lg text-2xl">🔭</span>
                    <span className="text-xs font-bold bg-white/20 px-2 py-1 rounded">Pre-study</span>
                  </div>
                  <h3 className="text-2xl font-bold mb-1">开始预习</h3>
                  <p className="text-sky-100 text-sm">智能生成单元重点词汇与Target Language</p>
               </div>

               <div onClick={handleStartLearning} className="group cursor-pointer bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:border-primary hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-8">
                    <span className="bg-indigo-50 p-2 rounded-lg text-2xl">📚</span>
                    <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded">Learning</span>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-1">正式学习</h3>
                  <p className="text-slate-500 text-sm">课文详解，语法Focus与中考考点分析</p>
               </div>
            </div>
          </div>
        )}

        {/* View: Preview */}
        {currentView === 'preview' && (
          <div className="max-w-3xl mx-auto pb-10">
            <div className="flex items-center gap-4 mb-8">
              <button onClick={() => setCurrentView('dashboard')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">← 返回</button>
              <h2 className="text-2xl font-bold text-slate-800">智能预习: {currentTopic}</h2>
            </div>

            {loading ? (
                <div className="text-center py-20">
                    <div className="animate-spin text-4xl mb-4 text-primary">🌀</div>
                    <p className="text-slate-500">AI正在分析 {user.grade} 教材重点...</p>
                    <p className="text-xs text-slate-400 mt-2">Connecting to Gemini...</p>
                </div>
            ) : quizQuestions.length > 0 ? (
                <QuizComponent questions={quizQuestions} onComplete={handleQuizComplete} />
            ) : (
                <>
                    <StudyList 
                        title="单元预习重点 (Textbook Preview)" 
                        points={previewPoints} 
                        onToggle={(id) => handleStudyPointToggle('preview', id)} 
                    />
                    
                    <div className="mt-8 flex justify-end">
                         <button 
                           onClick={generatePreviewQuiz}
                           className="bg-primary text-white px-6 py-3 rounded-lg font-bold shadow-lg shadow-sky-200 hover:bg-sky-600 transition-colors"
                         >
                            完成预习，进行轻测验 →
                         </button>
                    </div>
                </>
            )}
          </div>
        )}

        {/* View: Learning */}
        {currentView === 'learning' && (
          <div className="max-w-3xl mx-auto pb-10">
            <div className="flex items-center gap-4 mb-8">
              <button onClick={() => setCurrentView('dashboard')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">← 返回</button>
              <h2 className="text-2xl font-bold text-slate-800">深度学习: {currentTopic}</h2>
            </div>

            {loading ? (
                 <div className="text-center py-20">
                    <div className="animate-spin text-4xl mb-4 text-secondary">🧠</div>
                    <p className="text-slate-500">AI正在生成详细讲义与考点解析...</p>
                </div>
            ) : (
                <>
                    <StudyList 
                        title="教材核心考点 (Core Syllabus Points)" 
                        points={learningPoints} 
                        onToggle={(id) => handleStudyPointToggle('learning', id)} 
                    />
                    <div className="mt-12 bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                        <h3 className="text-indigo-900 font-bold mb-2">🎉 阶段完成</h3>
                        <p className="text-indigo-700 text-sm mb-4">你已经掌握了本单元的核心内容。建议前往"复习巩固"或直接进行"模拟测验"。</p>
                        <div className="flex gap-3">
                             <button onClick={handleStartReview} className="px-4 py-2 bg-white text-indigo-600 font-bold rounded shadow-sm border border-indigo-200 hover:bg-indigo-50">去复习</button>
                             <button onClick={handleStartTest} className="px-4 py-2 bg-indigo-600 text-white font-bold rounded shadow-md hover:bg-indigo-700">去测验</button>
                        </div>
                    </div>
                </>
            )}
          </div>
        )}

        {/* View: Review */}
        {currentView === 'review' && (
            <div className="max-w-3xl mx-auto pb-10">
                 <div className="flex items-center gap-4 mb-8">
                    <button onClick={() => setCurrentView('dashboard')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">← 返回</button>
                    <h2 className="text-2xl font-bold text-slate-800">复习巩固</h2>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    <div className="bg-orange-50 p-6 rounded-xl border border-orange-100">
                        <h3 className="font-bold text-orange-800 mb-2">易错点回顾</h3>
                        <p className="text-sm text-orange-600 mb-4">基于你的错题本 ({mistakeBook.length} 题) 智能生成的复习建议。</p>
                        {mistakeBook.length === 0 ? (
                            <div className="text-xs text-orange-400">目前没有错题记录，太棒了！</div>
                        ) : (
                            <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                                {mistakeBook.slice(0, 3).map(m => (
                                    <li key={m.id} className="truncate">{m.question.question}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                         <h3 className="font-bold text-blue-800 mb-2">本章重点再现</h3>
                         <p className="text-sm text-blue-600 mb-4">AI 提取的高频考点。</p>
                         <button onClick={handleStartLearning} className="text-sm font-bold text-blue-600 hover:underline">查看讲义 &gt;</button>
                    </div>
                </div>

                <h3 className="font-bold text-slate-700 mb-4">复习任务</h3>
                <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between shadow-sm">
                    <div>
                        <div className="font-bold text-slate-800">清除错题</div>
                        <div className="text-sm text-slate-500">针对历史错题进行专项训练</div>
                    </div>
                    <button 
                        onClick={generateMistakeQuiz}
                        className="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-bold hover:bg-black transition-colors"
                    >
                        开始专项复习
                    </button>
                </div>
            </div>
        )}

        {/* View: Test */}
        {currentView === 'test' && (
             <div className="max-w-3xl mx-auto pb-10">
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={() => setCurrentView('dashboard')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">← 返回</button>
                    <h2 className="text-2xl font-bold text-slate-800">模拟测验中心</h2>
                </div>

                {loading ? (
                    <div className="text-center py-20">
                        <div className="animate-spin text-4xl mb-4 text-indigo-500">⚡</div>
                        <p className="text-slate-500">正在组卷 (模拟东北地区常见考题)...</p>
                    </div>
                ) : quizQuestions.length > 0 ? (
                    <QuizComponent 
                        questions={quizQuestions} 
                        onComplete={handleQuizComplete} 
                        isSimulatedExam={quizMode === 'test_full'}
                    />
                ) : (
                    <div className="grid gap-6">
                        <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col items-center text-center">
                            <div className="text-4xl mb-4">🛡️</div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">易错题专项测验</h3>
                            <p className="text-slate-500 mb-6 max-w-sm">AI 根据之前的学习阶段和错题记录，生成你最容易丢分的题目。</p>
                            <button 
                                onClick={generateMistakeQuiz}
                                className="w-full max-w-xs py-3 bg-white border-2 border-slate-800 text-slate-800 font-bold rounded-lg hover:bg-slate-50 transition-colors"
                            >
                                开始专项测验
                            </button>
                        </div>

                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-8 rounded-2xl shadow-lg text-white flex flex-col items-center text-center">
                            <div className="text-4xl mb-4">🎓</div>
                            <h3 className="text-xl font-bold mb-2">全真模拟考试</h3>
                            <p className="text-indigo-100 mb-6 max-w-sm">完全模拟常规考试流程。考后生成详细的正向反馈报告与建议。</p>
                            <button 
                                onClick={generateFullExam}
                                className="w-full max-w-xs py-3 bg-white text-indigo-600 font-bold rounded-lg hover:bg-indigo-50 shadow-md transition-colors"
                            >
                                开始全真模拟
                            </button>
                        </div>
                    </div>
                )}
            </div>
        )}

        {/* View: Report */}
        {currentView === 'report' && (
            <div className="max-w-3xl mx-auto pb-10">
                 <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                    <div className="text-center mb-8">
                        <div className="inline-block p-4 rounded-full bg-emerald-100 text-4xl mb-4">🏆</div>
                        <h2 className="text-3xl font-bold text-slate-800 mb-2">考试分析报告</h2>
                        <p className="text-slate-500">Good job! Keep going.</p>
                    </div>
                    
                    <div className="prose prose-slate max-w-none">
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 whitespace-pre-wrap text-slate-700 leading-relaxed">
                            {examReport || "报告生成中..."}
                        </div>
                    </div>

                    <div className="mt-8 flex justify-center gap-4">
                        <button 
                            onClick={() => setCurrentView('dashboard')}
                            className="px-6 py-3 bg-slate-100 text-slate-700 font-bold rounded-lg hover:bg-slate-200"
                        >
                            回到主页
                        </button>
                        <button 
                             onClick={() => setCurrentView('review')}
                             className="px-6 py-3 bg-primary text-white font-bold rounded-lg hover:bg-sky-600"
                        >
                            前往复习建议
                        </button>
                    </div>
                 </div>
            </div>
        )}

         {/* View: Mistakes */}
         {currentView === 'mistakes' && (
             <div className="max-w-3xl mx-auto pb-10">
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={() => setCurrentView('dashboard')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">← 返回</button>
                    <h2 className="text-2xl font-bold text-slate-800">我的错题本</h2>
                </div>

                {mistakeBook.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
                        <p className="text-slate-400">暂无错题，继续保持！</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {mistakeBook.map((record) => (
                            <div key={record.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
                                <div className="absolute top-0 left-0 w-1 h-full bg-red-400"></div>
                                <div className="flex justify-between items-start mb-4">
                                    <h4 className="font-bold text-lg text-slate-800 pr-8">{record.question.question}</h4>
                                    <span className="text-xs bg-red-50 text-red-500 px-2 py-1 rounded">错题</span>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-lg mb-4 text-sm text-slate-600">
                                    <span className="font-bold text-slate-700 block mb-1">解析 / Explanation:</span>
                                    {record.question.explanation}
                                </div>
                                <div className="flex justify-between items-center text-xs text-slate-400">
                                    <span>Added: {record.dateAdded}</span>
                                    <button 
                                        onClick={() => handleMasterMistake(record.id)}
                                        className="text-primary hover:underline font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        Mark as Mastered (已掌握)
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
             </div>
         )}
      </main>
    </div>
  );
};

export default App;