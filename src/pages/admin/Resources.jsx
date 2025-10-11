import { useEffect, useMemo, useRef, useState } from "react";
import AddResourceModal from "../../components/AddResourceModal.jsx";
import AdminLayout from "../../layouts/AdminLayout.jsx";
import { resourcesAPI, subjectsAPI, chaptersAPI } from "../../api/resources.js";

// New modals below this file or move them into /components if you prefer.
import AddChapterModal from "../../components/AddChapterModal.jsx";
import AddSubjectModal from "../../components/AddSubjectModal.jsx";

export default function Resources() {
  // Navigation state
  const [level, setLevel] = useState("ssc"); // 'ssc' | 'hsc' | 'admission'
  const [year, setYear] = useState("");      // only for ssc/hsc
  const [paper, setPaper] = useState("1st"); // '1st' | '2nd'
  const [subject, setSubject] = useState("Chemistry");
  const [chapterKey, setChapterKey] = useState(""); // chapter id or name

  // Modal state
  const [isResModalOpen, setIsResModalOpen] = useState(false);
  const [isChapterModalOpen, setIsChapterModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);

  // Search (title)
  const [search, setSearch] = useState("");
  const searchInputRef = useRef(null);

  // Loading and error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Data stores - now loaded from backend
  const [subjects, setSubjects] = useState({
    ssc: [],
    hsc: [],
  });

  const [chapters, setChapters] = useState({
    ssc: { Chemistry: { "1st": [], "2nd": [] } },
    hsc: { Chemistry: { "1st": [], "2nd": [] } },
  });

  // Resources list
  const [resources, setResources] = useState([]);

  // Load initial data
  useEffect(() => {
    loadSubjects();
    loadChapters();
    loadResources();
  }, []);

  // Load subjects from backend
  const loadSubjects = async () => {
    try {
      const sscSubjects = await subjectsAPI.getSubjects('ssc');
      const hscSubjects = await subjectsAPI.getSubjects('hsc');
      setSubjects({
        ssc: sscSubjects.data || [],
        hsc: hscSubjects.data || [],
      });
    } catch (err) {
      console.error('Failed to load subjects:', err);
      // Keep default subjects if API fails
      setSubjects({
        ssc: ["Chemistry"],
        hsc: ["Chemistry"],
      });
    }
  };

  // Load chapters from backend
  const loadChapters = async () => {
    try {
      const chaptersData = await chaptersAPI.getChapters();
      const organized = {
        ssc: {},
        hsc: {},
      };

      // Organize chapters by level -> subject -> paper
      chaptersData.data?.forEach(chapter => {
        const { level, subject, paper } = chapter;
        if (!organized[level]) organized[level] = {};
        if (!organized[level][subject]) organized[level][subject] = { "1st": [], "2nd": [] };
        if (!organized[level][subject][paper]) organized[level][subject][paper] = [];
        organized[level][subject][paper].push(chapter);
      });

      setChapters(organized);
    } catch (err) {
      console.error('Failed to load chapters:', err);
      // Keep default structure if API fails
    }
  };

  // Load resources from backend
  const loadResources = async () => {
    try {
      setLoading(true);
      const resourcesData = await resourcesAPI.getResources();
      setResources(resourcesData.data || []);
    } catch (err) {
      console.error('Failed to load resources:', err);
      setError('Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  // Refresh resources when navigation changes
  useEffect(() => {
    const filters = {
      level,
      year: isStudentLevel ? year : undefined,
      subject,
      paper,
      chapterId: chapterKey || undefined,
    };
    
    // Remove empty filters
    Object.keys(filters).forEach(key => {
      if (!filters[key]) delete filters[key];
    });

    loadResourcesWithFilters(filters);
  }, [level, year, subject, paper, chapterKey]); // eslint-disable-line

  const loadResourcesWithFilters = async (filters) => {
    try {
      setLoading(true);
      const resourcesData = await resourcesAPI.getResources(filters);
      setResources(resourcesData.data || []);
    } catch (err) {
      console.error('Failed to load filtered resources:', err);
      setError('Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  // Years: currentYear + 1 … +3
  const years = useMemo(() => {
    const now = new Date().getFullYear();
    return [now + 1, now + 2, now + 3].map(String);
  }, []);

  const isStudentLevel = level === "ssc" || level === "hsc";
  const levelKey = level === "admission" ? "hsc" : level; // Admission uses HSC chapters

  const subjectList = subjects[levelKey] || [];
  const chapterList = chapters[levelKey]?.[subject]?.[paper] || [];

  // Backend-ready handlers
  const handleAddResource = async (newRes) => {
    try {
      setError("");
      const response = await resourcesAPI.createResource(newRes);
      setResources((prev) => [...prev, response.data]);
    } catch (err) {
      console.error('Failed to add resource:', err);
      throw new Error(err.message || 'Failed to add resource');
    }
  };

  const handleAddChapter = async ({ level: lv, subject: sbj, paper: ppr, no, name }) => {
    try {
      const chapterData = { level: lv, subject: sbj, paper: ppr, no: Number(no), name };
      const response = await chaptersAPI.createChapter(chapterData);
      
      // Update local state
      setChapters((prev) => {
        const copy = structuredClone(prev);
        if (!copy[lv]) copy[lv] = {};
        if (!copy[lv][sbj]) copy[lv][sbj] = { "1st": [], "2nd": [] };
        if (!copy[lv][sbj][ppr]) copy[lv][sbj][ppr] = [];
        copy[lv][sbj][ppr].push(response.data);
        return copy;
      });
    } catch (err) {
      console.error('Failed to add chapter:', err);
      throw new Error(err.message || 'Failed to add chapter');
    }
  };

  const handleAddSubject = async ({ level: lv, name }) => {
    try {
      const subjectData = { level: lv, name };
      await subjectsAPI.createSubject(subjectData);
      
      // Update local state
      setSubjects((prev) => {
        const set = new Set(prev[lv] || []);
        set.add(name);
        return { ...prev, [lv]: Array.from(set) };
      });
    } catch (err) {
      console.error('Failed to add subject:', err);
      throw new Error(err.message || 'Failed to add subject');
    }
  };

  const handleDeleteResource = async (id, index) => {
    try {
      await resourcesAPI.deleteResource(id);
      setResources((prev) => prev.filter((_, i) => i !== index));
    } catch (err) {
      console.error('Failed to delete resource:', err);
      setError('Failed to delete resource');
    }
  };

  // Keep chapter selection valid when dependencies change
  useEffect(() => {
    if (!subjectList.includes(subject)) {
      const fallback = subjectList[0] || "";
      setSubject(fallback);
    }
  }, [levelKey, subjectList, subject]); // eslint-disable-line

  useEffect(() => {
    const firstChapter = chapterList[0]?.id || "";
    if (!chapterList.find((c) => c.id === chapterKey)) {
      setChapterKey(firstChapter);
    }
  }, [levelKey, subject, paper, chapterList, chapterKey]); // eslint-disable-line

  // Space key -> focus search (when not typing in an input/textarea)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target.tagName.toLowerCase();
      const typing =
        tag === "input" ||
        tag === "textarea" ||
        e.target.isContentEditable;
      if (!typing && e.code === "Space") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Filter resources by search term (title)
  const filteredResources = resources.filter((r) => {
    const titleMatch = r.title.toLowerCase().includes(search.toLowerCase());
    return titleMatch;
  });

  return (
    <AdminLayout>
      {/* Ensure proper spacing from header/navbar */}
      <div className="w-full">
        <div className="max-w-none w-full px-3 sm:px-4 lg:px-6 py-4">
          <div className="space-y-4 sm:space-y-6">
            {/* Page Header - Clear separation */}
            <div className="w-full">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-primary mb-2">
                রিসোর্স ম্যানেজমেন্ট
              </h1>
              <p className="text-sm text-gray-600">নতুন রিসোর্স যোগ করুন এবং বিদ্যমান রিসোর্স পরিচালনা করুন</p>
            </div>

            {error && (
              <div className="w-full bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Main Content - Stack on mobile, side-by-side on desktop */}
            <div className="w-full flex flex-col lg:grid lg:grid-cols-4 gap-4 lg:gap-6">
              
              {/* Navigation Panel */}
              <div className="w-full lg:col-span-1">
                <div className="bg-white p-4 rounded-lg border shadow-sm">
                  <h2 className="font-semibold mb-4 text-base text-gray-800 pb-2 border-b border-gray-200">
                    নেভিগেশন ফিল্টার
                  </h2>
                  <div className="space-y-4">
                    {/* Level */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">লেভেল</label>
                      <select
                        className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                        value={level}
                        onChange={(e) => {
                          const v = e.target.value;
                          setLevel(v);
                          setYear("");
                          setPaper("1st");
                          setSubject((subjects[v === "admission" ? "hsc" : v] || [])[0] || "Chemistry");
                        }}
                      >
                        <option value="ssc">SSC</option>
                        <option value="hsc">HSC</option>
                        <option value="admission">Admission</option>
                      </select>
                    </div>

                    {/* Year (SSC/HSC only) */}
                    {isStudentLevel && (
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-2">বছর</label>
                        <select
                          className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                        >
                          <option value="">Year (optional)</option>
                          {years.map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Subject */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">বিষয়</label>
                      <div className="flex gap-2">
                        <select
                          className="flex-1 p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                        >
                          {subjectList.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <button
                          className="px-3 py-3 text-xs font-medium whitespace-nowrap bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                          onClick={() => setIsSubjectModalOpen(true)}
                        >
                          + বিষয়
                        </button>
                      </div>
                    </div>

                    {/* Paper */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">পেপার</label>
                      <select
                        className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                        value={paper}
                        onChange={(e) => setPaper(e.target.value)}
                      >
                        <option value="1st">1st Paper</option>
                        <option value="2nd">2nd Paper</option>
                      </select>
                    </div>

                    {/* Chapter */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">অধ্যায়</label>
                      <select
                        className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                        value={chapterKey}
                        onChange={(e) => setChapterKey(e.target.value)}
                      >
                        {chapterList.map((c) => (
                          <option key={c.id} value={c.id}>
                            {`Chapter ${c.no}: ${c.name}`}
                          </option>
                        ))}
                      </select>
                      <button
                        className="w-full mt-3 bg-primary text-white py-3 px-4 rounded-lg hover:bg-secondary transition-colors text-sm font-medium"
                        onClick={() => setIsChapterModalOpen(true)}
                      >
                        + অধ্যায় যোগ করুন
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Resources Panel */}
              <div className="w-full lg:col-span-3">
                <div className="bg-white rounded-lg border shadow-sm">
                  {/* Header */}
                  <div className="p-4 border-b border-gray-200">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <h2 className="font-semibold text-lg text-gray-800">
                          {chapterList.find((c) => c.id === chapterKey)
                            ? `অধ্যায় ${chapterList.find((c) => c.id === chapterKey)?.no} এর রিসোর্স`
                            : "সকল রিসোর্স"}
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                          {filteredResources.length} টি রিসোর্স পাওয়া গেছে
                        </p>
                      </div>
                      <button
                        className="bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-secondary transition-colors text-sm font-medium whitespace-nowrap flex items-center gap-2"
                        onClick={() => setIsResModalOpen(true)}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        নতুন রিসোর্স
                      </button>
                    </div>
                  </div>

                  {/* Search */}
                  <div className="p-4 border-b border-gray-100">
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="রিসোর্স খুঁজুন (শিরোনাম দিয়ে)..."
                      className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  {/* Resources Content */}
                  <div className="p-4">
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                      {loading ? (
                        <div className="col-span-full text-center py-12">
                          <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-gray-500 bg-white">
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            লোড হচ্ছে...
                          </div>
                        </div>
                      ) : filteredResources.map((res, index) => (
                        <div key={res.id || index} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-gray-50">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                {res.type.toUpperCase()}
                              </span>
                              <span className="text-xs text-gray-500">#{res.id}</span>
                            </div>
                          </div>
                          
                          <h3 className="font-semibold text-sm sm:text-base mb-3 text-gray-900 leading-tight">
                            {res.title}
                          </h3>

                          {res.type === "youtube" ? (
                            <div className="aspect-video w-full mb-3 rounded-lg overflow-hidden border">
                              <iframe
                                className="w-full h-full"
                                src={res.content}
                                title={res.title}
                                allowFullScreen
                              />
                            </div>
                          ) : res.type === "pdf" ? (
                            <div className="mb-3">
                              <a
                                href={res.content}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-blue-600 text-sm hover:text-blue-800 hover:underline transition-colors"
                              >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                                PDF ডাউনলোড করুন
                              </a>
                            </div>
                          ) : (
                            <p className="mb-3 text-sm text-gray-700 leading-relaxed">
                              {res.content.length > 120 ? `${res.content.substring(0, 120)}...` : res.content}
                            </p>
                          )}

                          {/* Resource metadata */}
                          <div className="mb-4">
                            <div className="flex flex-wrap gap-1.5 text-xs">
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                📚 {res.level}
                              </span>
                              {res.batch && (
                                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">
                                  🎓 {res.batch}
                                </span>
                              )}
                              {res.year && (
                                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                                  📅 {res.year}
                                </span>
                              )}
                              <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                                📖 {res.subject}
                              </span>
                              <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full">
                                📄 {res.paper}
                              </span>
                            </div>
                          </div>

                          {/* Action buttons */}
                          <div className="flex flex-wrap gap-2">
                            <button className="flex items-center gap-1.5 text-sm font-medium text-green-600 hover:text-green-800 px-3 py-2 rounded-md border border-green-300 hover:bg-green-50 transition-colors">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                              এডিট
                            </button>
                            <button
                              className="flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-800 px-3 py-2 rounded-md border border-red-300 hover:bg-red-50 transition-colors"
                              onClick={() => handleDeleteResource(res.id, index)}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              মুছুন
                            </button>
                          </div>
                        </div>
                      ))}

                      {!loading && filteredResources.length === 0 && (
                        <div className="col-span-full text-center py-12">
                          <div className="max-w-sm mx-auto">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">কোন রিসোর্স নেই</h3>
                            <p className="mt-1 text-sm text-gray-500">নতুন রিসোর্স যোগ করে শুরু করুন</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modals */}
        <AddResourceModal
          isOpen={isResModalOpen}
          onClose={() => setIsResModalOpen(false)}
          onAdd={handleAddResource}
          defaults={{
            level,
            year: isStudentLevel ? year : "",
            subject,
            paper,
            chapterId: chapterKey,
            years,
            subjectsByLevel: subjects,
            chaptersByLevel: chapters,
          }}
        />

        <AddChapterModal
          isOpen={isChapterModalOpen}
          onClose={() => setIsChapterModalOpen(false)}
          onAdd={handleAddChapter}
          subjectsByLevel={subjects}
        />

        <AddSubjectModal
          isOpen={isSubjectModalOpen}
          onClose={() => setIsSubjectModalOpen(false)}
          onAdd={handleAddSubject}
        />
      </div>
    </AdminLayout>
  );
}