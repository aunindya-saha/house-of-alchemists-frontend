import { useState, useEffect, useMemo } from "react";
import AdminLayout from "../../layouts/AdminLayout.jsx";
import { MagnifyingGlassIcon, CheckBadgeIcon, ClockIcon, TrashIcon, PaperAirplaneIcon, XMarkIcon } from "@heroicons/react/24/outline";

// Mock API functions - replace these with actual backend calls
const questionsAPI = {
  getQuestions: async (filters = {}) => {
    // Replace with actual API call
    const response = await fetch('/api/admin/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(filters),
    });
    return response.json();
  },
  replyToQuestion: async (questionId, replyData) => {
    // Replace with actual API call
    const response = await fetch(`/api/admin/questions/${questionId}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(replyData),
    });
    return response.json();
  },
  deleteQuestion: async (questionId) => {
    // Replace with actual API call
    const response = await fetch(`/api/admin/questions/${questionId}`, {
      method: 'DELETE',
    });
    return response.json();
  }
};

export default function QuestionsModeration() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("All");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [paperFilter, setPaperFilter] = useState("All");
  const [chapterFilter, setChapterFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [replyModal, setReplyModal] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyLoading, setReplyLoading] = useState(false);

  // Load questions on mount
  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const response = await questionsAPI.getQuestions();
      setQuestions(response.data || []);
    } catch (err) {
      console.error('Failed to load questions:', err);
      setError('প্রশ্ন লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const timeAgo = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    const s = Math.floor(diff / 1000);
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return `${d}d ago`;
  };

  // Filtered questions
  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const searchMatch = search.trim() === "" ||
        q.title.toLowerCase().includes(search.toLowerCase()) ||
        q.content.toLowerCase().includes(search.toLowerCase()) ||
        q.student?.name?.toLowerCase().includes(search.toLowerCase());

      const levelMatch = levelFilter === "All" || q.level === levelFilter;
      const subjectMatch = subjectFilter === "All" || q.subject === subjectFilter;
      const paperMatch = paperFilter === "All" || q.paper === paperFilter;
      const chapterMatch = chapterFilter === "All" || `Chapter ${q.chapterNo}: ${q.chapterName}` === chapterFilter;
      const statusMatch = statusFilter === "All" || q.status === statusFilter;

      return searchMatch && levelMatch && subjectMatch && paperMatch && chapterMatch && statusMatch;
    });
  }, [questions, search, levelFilter, subjectFilter, paperFilter, chapterFilter, statusFilter]);

  // Handle reply to question
  const handleReply = async () => {
    if (!replyText.trim()) return;

    try {
      setReplyLoading(true);
      const replyData = {
        content: replyText,
        adminName: "Admin", // Replace with actual admin name from auth context
      };

      const response = await questionsAPI.replyToQuestion(replyModal.id, replyData);

      // Update local state
      setQuestions(prev => prev.map(q =>
        q.id === replyModal.id
          ? { ...q, adminReply: response.data.adminReply, status: "answered" }
          : q
      ));

      setReplyModal(null);
      setReplyText("");
      alert('উত্তর সফলভাবে পাঠানো হয়েছে!');
    } catch (err) {
      console.error('Failed to reply:', err);
      alert('উত্তর পাঠাতে সমস্যা হয়েছে');
    } finally {
      setReplyLoading(false);
    }
  };

  // Handle question delete
  const handleDelete = async (questionId) => {
    if (!window.confirm('আপনি কি নিশ্চিত যে এই প্রশ্নটি মুছতে চান?')) return;

    try {
      await questionsAPI.deleteQuestion(questionId);
      setQuestions(prev => prev.filter(q => q.id !== questionId));
      alert('প্রশ্নটি সফলভাবে মুছে ফেলা হয়েছে');
    } catch (err) {
      console.error('Failed to delete question:', err);
      alert('প্রশ্ন মুছতে সমস্যা হয়েছে');
    }
  };

  // Filter options for level, subject, paper, chapter, and status
  const levels = useMemo(() => {
    const set = new Set(questions.map(q => q.level).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [questions]);

  const subjects = useMemo(() => {
    const set = new Set(filteredQuestions.map(q => q.subject).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [filteredQuestions]);

  const papers = useMemo(() => {
    const set = new Set(filteredQuestions.map(q => q.paper).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [filteredQuestions]);

  const chapters = useMemo(() => {
    const set = new Set(filteredQuestions.map(q => `Chapter ${q.chapterNo}: ${q.chapterName}`).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [filteredQuestions]);

  const statusOptions = ["All", "pending", "answered", "rejected"];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">প্রশ্ন মডারেশন</h1>
          <p className="text-sm text-gray-600">ছাত্রছাত্রীদের প্রশ্নের উত্তর দিন এবং পরিচালনা করুন</p>
        </div>

        {/* Filters */}
        <div className="bg-white border rounded-xl p-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="relative">
              <MagnifyingGlassIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm"
                placeholder="প্রশ্ন বা ছাত্রের নাম খুঁজুন..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="p-2 border rounded-lg text-sm"
              value={levelFilter}
              onChange={(e) => {
                setLevelFilter(e.target.value);
                setSubjectFilter("All");
                setPaperFilter("All");
                setChapterFilter("All");
              }}
            >
              {levels.map(level => (
                <option key={level} value={level}>
                  {level === "All" ? "সব লেভেল" : level.toUpperCase()}
                </option>
              ))}
            </select>

            <select
              className="p-2 border rounded-lg text-sm"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              {subjects.map(subject => (
                <option key={subject} value={subject}>
                  {subject === "All" ? "সব বিষয়" : subject}
                </option>
              ))}
            </select>

            <select
              className="p-2 border rounded-lg text-sm"
              value={paperFilter}
              onChange={(e) => setPaperFilter(e.target.value)}
            >
              {papers.map(paper => (
                <option key={paper} value={paper}>
                  {paper === "All" ? "সব পেপার" : paper}
                </option>
              ))}
            </select>

            <select
              className="p-2 border rounded-lg text-sm"
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value)}
            >
              {chapters.map(chapter => (
                <option key={chapter} value={chapter}>
                  {chapter === "All" ? "সব অধ্যায়" : chapter}
                </option>
              ))}
            </select>

            <select
              className="p-2 border rounded-lg text-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {statusOptions.map(status => (
                <option key={status} value={status}>
                  {status === "All" ? "সব স্ট্যাটাস" : status}
                </option>
              ))}
            </select>
          </div>
        </div>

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
              <div key={question.id} className="bg-white rounded-xl shadow-sm p-5 border border-gray-200">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{question.title}</h3>
                    <p className="text-sm text-gray-600">{question.content}</p>
                    <div className="text-xs text-gray-500">ছাত্র: <span className="font-medium">{question.student?.name}</span></div>
                    <div className="text-xs text-gray-500">{timeAgo(question.createdAt)}</div>
                  </div>
                  <div>
                    <span className={`text-xs px-2 py-1 rounded-full ${question.status === "pending" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                      {question.status === "pending" ? (
                        <>
                          <ClockIcon className="w-3 h-3 inline mr-1" />
                          অপেক্ষমান
                        </>
                      ) : (
                        <>
                          <CheckBadgeIcon className="w-3 h-3 inline mr-1" />
                          উত্তর দেওয়া হয়েছে
                        </>
                      )}
                    </span>
                  </div>
                </div>
                <div className="flex gap-4 mt-4">
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm"
                    onClick={() => setReplyModal(question)}
                  >
                    <PaperAirplaneIcon className="w-4 h-4 inline mr-1" />
                    উত্তর দিন
                  </button>
                  <button
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm"
                    onClick={() => handleDelete(question.id)}
                  >
                    <TrashIcon className="w-4 h-4 inline mr-1" />
                    মুছুন
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Reply Modal */}
        {replyModal && (
          <ReplyModal
            question={replyModal}
            replyText={replyText}
            setReplyText={setReplyText}
            onSubmit={handleReply}
            loading={replyLoading}
            onClose={() => {
              setReplyModal(null);
              setReplyText("");
            }}
          />
        )}
      </div>
    </AdminLayout>
  );
}

// Reply Modal Component
function ReplyModal({ question, replyText, setReplyText, onSubmit, loading, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">প্রশ্নের উত্তর দিন</h3>
              <p className="text-sm text-gray-600 mt-1">ছাত্র: {question.student?.name}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-4 max-h-[60vh] overflow-y-auto">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="এখানে আপনার উত্তর লিখুন..."
            className="w-full h-32 p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={loading}
          />
        </div>
        <div className="p-4 border-t border-gray-200 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            disabled={loading}
          >
            বাতিল
          </button>
          <button
            onClick={onSubmit}
            disabled={!replyText.trim() || loading}
            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                পাঠানো হচ্ছে...
              </>
            ) : (
              <>
                <PaperAirplaneIcon className="w-4 h-4" />
                উত্তর পাঠান
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
