import { useMemo, useState, useEffect } from "react";
import StudentLayout from "../../layouts/StudentLayout.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { 
  ChatBubbleLeftRightIcon, 
  MagnifyingGlassIcon, 
  TagIcon, 
  PlusIcon, 
  CheckBadgeIcon,
  SparklesIcon,
  PaperAirplaneIcon
} from "@heroicons/react/24/outline";

// Mock API calls - replace with real backend
const questionsAPI = {
  getQuestions: async (filters = {}) => {
    // Mock implementation
    return {
      data: [
        {
          id: "q1",
          title: "How to quickly find limiting reagent?",
          content: "Given masses feel tedious—any trick for exam? Example: 10g CaCO3 + 15g HCl.",
          level: "hsc",
          year: "2025",
          batch: "Science",
          subject: "Chemistry",
          paper: "1st",
          chapterNo: 3,
          chapterName: "Mole Concept",
          student: { name: "Nusrat", id: "student123" },
          createdAt: "2025-08-08T12:00:00",
          adminReply: {
            content: "Convert to moles, divide by coefficient, smallest wins. Also watch units—grams ↔ moles is key.",
            adminName: "Dr. Rahman",
            repliedAt: "2025-08-08T14:30:00"
          },
          status: "answered"
        },
        {
          id: "q2", 
          title: "Difference between isomers & homologous series?",
          content: "I mix them up—simple definition please.",
          level: "hsc",
          year: "2025", 
          batch: "Science",
          subject: "Chemistry",
          paper: "2nd",
          chapterNo: 5,
          chapterName: "Organic Basics",
          student: { name: "Imran", id: "student456" },
          createdAt: "2025-08-07T10:00:00",
          adminReply: null,
          status: "pending"
        }
      ]
    };
  },
  
  createQuestion: async (questionData) => {
    // Mock implementation
    const newQuestion = {
      id: `q${Date.now()}`,
      ...questionData,
      createdAt: new Date().toISOString(),
      adminReply: null,
      status: "pending"
    };
    return { data: newQuestion };
  }
};

const chatbotAPI = {
  sendMessage: async (message, context) => {
    try {
      const response = await fetch('http://localhost:5000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          context: context
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      return {
        data: {
          response: data.response,
          timestamp: data.timestamp || new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Chatbot API error:', error);
      
      // Fallback to mock response if server is not available
      if (error.message.includes('fetch')) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return {
          data: {
            response: `দুঃখিত, চ্যাটবট সার্ভার এই মুহূর্তে অনুপলব্ধ। আপনার প্রশ্ন "${message}" সম্পর্কে ${context.subject} ${context.paper} পেপার, অধ্যায় ${context.chapterNo}: ${context.chapterName} এর ভিত্তিতে আমি সাহায্য করতে পারি। দয়া করে পরে আবার চেষ্টা করুন।`,
            timestamp: new Date().toISOString()
          }
        };
      }
      
      throw error;
    }
  }
};

function timeAgo(iso) { 
  const diff = Date.now() - new Date(iso).getTime(); 
  const s = Math.floor(diff / 1000); 
  if (s < 60) return `${s}s ago`; 
  const m = Math.floor(s / 60); 
  if (m < 60) return `${m}m ago`; 
  const h = Math.floor(m / 60); 
  if (h < 24) return `${h}h ago`; 
  const d = Math.floor(h / 24); 
  return `${d}d ago`; 
}

// Development toggle - set to false for production
const IS_DEVELOPMENT = true;

export default function StudentBlogs() {
  const { user } = useAuth();
  
  // Questions state
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Filters
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [paperFilter, setPaperFilter] = useState("All");
  const [chapterFilter, setChapterFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  
  // Ask question modal
  const [askOpen, setAskOpen] = useState(false);
  const [askForm, setAskForm] = useState({
    title: "",
    content: "",
    subject: "Chemistry",
    paper: "1st", 
    chapterNo: "",
    chapterName: ""
  });

  // Chatbot state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatContext, setChatContext] = useState({
    subject: "Chemistry",
    paper: "1st",
    chapterNo: "",
    chapterName: ""
  });

  // Load questions
  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const filters = {
        level: user?.level || (IS_DEVELOPMENT ? "hsc" : undefined),
        year: user?.year || (IS_DEVELOPMENT ? "2025" : undefined),
        batch: user?.batch || (IS_DEVELOPMENT ? "Science" : undefined)
      };
      const response = await questionsAPI.getQuestions(filters);
      setQuestions(response.data);
    } catch (err) {
      console.error('Failed to load questions:', err);
      setError('প্রশ্ন লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  // Filter options
  const subjects = useMemo(() => {
    const set = new Set(questions.map(q => q.subject));
    return ["All", ...Array.from(set)];
  }, [questions]);

  const papers = useMemo(() => {
    if (subjectFilter === "All") return ["All"];
    const set = new Set(questions.filter(q => q.subject === subjectFilter).map(q => q.paper));
    return ["All", ...Array.from(set)];
  }, [questions, subjectFilter]);

  const chapters = useMemo(() => {
    if (subjectFilter === "All" || paperFilter === "All") return ["All"];
    const set = new Set(
      questions
        .filter(q => q.subject === subjectFilter && q.paper === paperFilter)
        .map(q => `Chapter ${q.chapterNo}: ${q.chapterName}`)
    );
    return ["All", ...Array.from(set)];
  }, [questions, subjectFilter, paperFilter]);

  // Filtered questions
  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const searchMatch = search.trim() === "" || 
        q.title.toLowerCase().includes(search.toLowerCase()) ||
        q.content.toLowerCase().includes(search.toLowerCase()) ||
        q.chapterName.toLowerCase().includes(search.toLowerCase());

      const subjectMatch = subjectFilter === "All" || q.subject === subjectFilter;
      const paperMatch = paperFilter === "All" || q.paper === paperFilter;
      const chapterMatch = chapterFilter === "All" || 
        chapterFilter === `Chapter ${q.chapterNo}: ${q.chapterName}`;
      const statusMatch = statusFilter === "All" || q.status === statusFilter;

      return searchMatch && subjectMatch && paperMatch && chapterMatch && statusMatch;
    });
  }, [questions, search, subjectFilter, paperFilter, chapterFilter, statusFilter]);

  // Submit question
  const submitQuestion = async () => {
    if (!askForm.title.trim() || !askForm.content.trim()) {
      alert('অনুগ্রহ করে সব ক্ষেত্র পূরণ করুন');
      return;
    }

    try {
      const questionData = {
        ...askForm,
        level: user?.level || (IS_DEVELOPMENT ? "hsc" : ""),
        year: user?.year || (IS_DEVELOPMENT ? "2025" : ""),
        batch: user?.batch || (IS_DEVELOPMENT ? "Science" : ""),
        student: {
          name: user?.name || (IS_DEVELOPMENT ? "Test User" : "Unknown"),
          id: user?.id || (IS_DEVELOPMENT ? "test123" : "unknown")
        }
      };

      const response = await questionsAPI.createQuestion(questionData);
      setQuestions([response.data, ...questions]);
      setAskForm({
        title: "",
        content: "",
        subject: "Chemistry",
        paper: "1st",
        chapterNo: "",
        chapterName: ""
      });
      setAskOpen(false);
      alert('আপনার প্রশ্ন সফলভাবে জমা হয়েছে!');
    } catch (err) {
      console.error('Failed to submit question:', err);
      alert('প্রশ্ন জমা দিতে সমস্যা হয়েছে');
    }
  };

  // Chatbot functions
  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: chatInput,
      timestamp: new Date().toISOString()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput("");
    setChatLoading(true);

    try {
      const response = await chatbotAPI.sendMessage(chatInput, chatContext);
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.data.response,
        timestamp: response.data.timestamp
      };
      setChatMessages(prev => [...prev, botMessage]);
    } catch (err) {
      console.error('Chatbot error:', err);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'দুঃখিত, এই মুহূর্তে আমি উত্তর দিতে পারছি না। পরে আবার চেষ্টা করুন।',
        timestamp: new Date().toISOString()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setChatLoading(false);
    }
  };

  if (!user && !IS_DEVELOPMENT) {
    return (
      <StudentLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">অনুগ্রহ করে লগইন করুন</p>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Development Mode Indicator */}
        {IS_DEVELOPMENT && !user && (
          <div className="bg-orange-100 border border-orange-200 text-orange-700 px-4 py-3 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="font-medium">🔧 Development Mode</span>
              <span className="text-sm">- Authentication bypassed for testing</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">প্রশ্ন ও সন্দেহ</h1>
          <p className="text-sm text-gray-600">আপনার প্রশ্ন জিজ্ঞাসা করুন এবং শিক্ষকের উত্তর পান</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white hover:bg-secondary transition-colors"
            onClick={() => setAskOpen(true)}
          >
            <PlusIcon className="w-5 h-5" />
            প্রশ্ন জিজ্ঞাসা করুন
          </button>
          <button
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
            onClick={() => setChatOpen(true)}
          >
            <SparklesIcon className="w-5 h-5" />
            AI চ্যাটবট
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white border rounded-xl p-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative">
              <MagnifyingGlassIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm"
                placeholder="প্রশ্ন খুঁজুন..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <select
              className="p-2 border rounded-lg text-sm"
              value={subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value);
                setPaperFilter("All");
                setChapterFilter("All");
              }}
            >
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <select
              className="p-2 border rounded-lg text-sm"
              value={paperFilter}
              onChange={(e) => {
                setPaperFilter(e.target.value);
                setChapterFilter("All");
              }}
              disabled={subjectFilter === "All"}
            >
              {papers.map(p => <option key={p} value={p}>{p}</option>)}
            </select>

            <select
              className="p-2 border rounded-lg text-sm"
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value)}
              disabled={subjectFilter === "All" || paperFilter === "All"}
            >
              {chapters.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <select
              className="p-2 border rounded-lg text-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">সব স্ট্যাটাস</option>
              <option value="pending">অপেক্ষমান</option>
              <option value="answered">উত্তর দেওয়া</option>
            </select>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="text-gray-500">লোড হচ্ছে...</div>
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="text-center py-12 bg-white border rounded-xl">
              <div className="text-gray-500">কোন প্রশ্ন পাওয়া যায়নি</div>
            </div>
          ) : (
            filteredQuestions.map(question => (
              <QuestionCard key={question.id} question={question} />
            ))
          )}
        </div>

        {/* Ask Question Modal */}
        {askOpen && (
          <AskQuestionModal
            askForm={askForm}
            setAskForm={setAskForm}
            onSubmit={submitQuestion}
            onClose={() => setAskOpen(false)}
          />
        )}

        {/* Chatbot Modal */}
        {chatOpen && (
          <ChatbotModal
            messages={chatMessages}
            input={chatInput}
            setInput={setChatInput}
            context={chatContext}
            setContext={setChatContext}
            onSend={sendChatMessage}
            loading={chatLoading}
            onClose={() => setChatOpen(false)}
          />
        )}
      </div>
    </StudentLayout>
  );
}

// Question Card Component
function QuestionCard({ question }) {
  return (
    <div className="bg-white border rounded-xl p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
            <span className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
              {question.level.toUpperCase()}
            </span>
            <span className="px-2 py-1 rounded-full bg-green-50 text-green-700 border border-green-100">
              {question.subject}
            </span>
            <span className="px-2 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
              {question.paper} Paper
            </span>
            <span className="px-2 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-100">
              Chapter {question.chapterNo}: {question.chapterName}
            </span>
            <span className="text-gray-500">{timeAgo(question.createdAt)}</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">{question.title}</h3>
          <p className="text-sm text-gray-700 mb-3">{question.content}</p>
          <p className="text-xs text-gray-500">প্রশ্নকর্তা: {question.student.name}</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          question.status === 'answered' 
            ? 'bg-green-100 text-green-800 border border-green-200' 
            : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
        }`}>
          {question.status === 'answered' ? 'উত্তর দেওয়া' : 'অপেক্ষমান'}
        </span>
      </div>

      {/* Admin Reply */}
      {question.adminReply && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <CheckBadgeIcon className="w-5 h-5 text-green-600" />
            <span className="font-medium text-green-800">শিক্ষকের উত্তর</span>
            <span className="text-xs text-green-600">- {question.adminReply.adminName}</span>
            <span className="text-xs text-green-600">{timeAgo(question.adminReply.repliedAt)}</span>
          </div>
          <p className="text-sm text-green-800 leading-relaxed">{question.adminReply.content}</p>
        </div>
      )}
    </div>
  );
}

// Ask Question Modal Component
function AskQuestionModal({ askForm, setAskForm, onSubmit, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="w-full max-w-md bg-white rounded-xl shadow-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">প্রশ্ন জিজ্ঞাসা করুন</h3>
          <button
            className="text-gray-400 hover:text-gray-600"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="space-y-3">
          <input
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            placeholder="প্রশ্নের শিরোনাম..."
            value={askForm.title}
            onChange={(e) => setAskForm({ ...askForm, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              value={askForm.subject}
              onChange={(e) => setAskForm({ ...askForm, subject: e.target.value })}
            >
              <option value="Chemistry">Chemistry</option>
              <option value="Physics">Physics</option>
              <option value="Biology">Biology</option>
              <option value="Mathematics">Mathematics</option>
            </select>

            <select
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              value={askForm.paper}
              onChange={(e) => setAskForm({ ...askForm, paper: e.target.value })}
            >
              <option value="1st">1st Paper</option>
              <option value="2nd">2nd Paper</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="অধ্যায় নম্বর (যেমন: 3)"
              value={askForm.chapterNo}
              onChange={(e) => setAskForm({ ...askForm, chapterNo: e.target.value })}
            />

            <input
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="অধ্যায়ের নাম"
              value={askForm.chapterName}
              onChange={(e) => setAskForm({ ...askForm, chapterName: e.target.value })}
            />
          </div>

          <textarea
            className="w-full p-3 border border-gray-300 rounded-lg min-h-[120px] focus:ring-2 focus:ring-primary focus:border-primary"
            placeholder="আপনার প্রশ্ন বিস্তারিত লিখুন..."
            value={askForm.content}
            onChange={(e) => setAskForm({ ...askForm, content: e.target.value })}
          />
        </div>

        <div className="flex gap-3">
          <button
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            onClick={onClose}
          >
            বাতিল
          </button>
          <button
            className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary"
            onClick={onSubmit}
          >
            প্রশ্ন জমা দিন
          </button>
        </div>
      </div>
    </div>
  );
}

// Chatbot Modal Component
function ChatbotModal({ messages, input, setInput, context, setContext, onSend, loading, onClose }) {
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="w-full max-w-2xl h-[600px] bg-white rounded-xl shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <SparklesIcon className="w-6 h-6 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">AI চ্যাটবট</h3>
          </div>
          <button
            className="text-gray-400 hover:text-gray-600"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* Context Selection */}
        <div className="p-4 border-b bg-gray-50">
          <div className="grid grid-cols-4 gap-2">
            <select
              className="p-2 border rounded text-sm"
              value={context.subject}
              onChange={(e) => setContext({ ...context, subject: e.target.value })}
            >
              <option value="Chemistry">Chemistry</option>
              <option value="Physics">Physics</option>
              <option value="Biology">Biology</option>
              <option value="Mathematics">Mathematics</option>
            </select>

            <select
              className="p-2 border rounded text-sm"
              value={context.paper}
              onChange={(e) => setContext({ ...context, paper: e.target.value })}
            >
              <option value="1st">1st Paper</option>
              <option value="2nd">2nd Paper</option>
            </select>

            <input
              className="p-2 border rounded text-sm"
              placeholder="অধ্যায় নম্বর"
              value={context.chapterNo}
              onChange={(e) => setContext({ ...context, chapterNo: e.target.value })}
            />

            <input
              className="p-2 border rounded text-sm"
              placeholder="অধ্যায়ের নাম"
              value={context.chapterName}
              onChange={(e) => setContext({ ...context, chapterName: e.target.value })}
            />
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <SparklesIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p>আমাকে কোন প্রশ্ন করুন! আমি আপনার পড়াশোনায় সাহায্য করতে পারি।</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    message.type === 'user'
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                  <p className={`text-xs mt-1 ${
                    message.type === 'user' ? 'text-primary-200' : 'text-gray-500'
                  }`}>
                    {timeAgo(message.timestamp)}
                  </p>
                </div>
              </div>
            ))
          )}
          
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="animate-spin w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
                  <span className="text-sm">চিন্তা করছি...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <textarea
              className="flex-1 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="আপনার প্রশ্ন লিখুন..."
              rows="2"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
            />
            <button
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={onSend}
              disabled={loading || !input.trim()}
            >
              <PaperAirplaneIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

