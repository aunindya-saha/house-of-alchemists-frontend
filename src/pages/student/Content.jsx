import { useMemo, useState, useEffect } from "react";
import StudentLayout from "../../layouts/StudentLayout.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { resourcesAPI } from "../../api/resources.js";
import { PlayCircleIcon, DocumentTextIcon, XMarkIcon } from "@heroicons/react/24/solid";

/* -------------------- Helpers -------------------- */

const ytId = (url) => {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1);
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const parts = u.pathname.split("/");
    return parts.includes("embed") ? parts.pop() : "";
  } catch {
    return "";
  }
};

// Normalize various Google Drive file URL shapes to previewable embed.
const drivePreviewUrl = (url) => {
  try {
    const u = new URL(url);
    const host = u.hostname;
    if (!/drive\.google\.com|docs\.google\.com/.test(host)) return null;

    // /file/d/<id>/view
    const matchFile = u.pathname.match(/\/file\/d\/([^/]+)/);
    if (matchFile) return `https://drive.google.com/file/d/${matchFile[1]}/preview`;

    // open?id=<id> or uc?id=<id>
    const id = u.searchParams.get("id");
    if (id) return `https://drive.google.com/file/d/${id}/preview`;

    return null; // unknown drive format
  } catch {
    return null;
  }
};

function YouTubeEmbed({ url, title }) {
  const id = ytId(url);
  if (!id) return <p className="text-sm text-gray-500">Invalid YouTube link.</p>;
  return (
    <div className="aspect-video w-full overflow-hidden rounded-lg border">
      <iframe
        className="w-full h-full"
        src={`https://www.youtube.com/embed/${id}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}

function PDFViewer({ url }) {
  const drive = drivePreviewUrl(url);
  const finalUrl = drive ?? url;
  return (
    <div className="w-full h-[70vh] rounded-lg border overflow-hidden bg-white">
      <iframe title="PDF" src={finalUrl} className="w-full h-full" />
    </div>
  );
}

function TextNote({ text }) {
  return (
    <div className="p-4 bg-white rounded-lg border leading-relaxed text-gray-800 whitespace-pre-wrap">{text}</div>
  );
}

function ResourceCard({ res, onOpen }) {
  return (
    <button
      onClick={() => onOpen(res)}
      className="w-full text-left rounded-lg border bg-white hover:shadow transition p-3 flex items-center gap-3"
    >
      <div className="w-9 h-9 rounded-md flex items-center justify-center bg-primary/10 text-primary">
        {res.type === "youtube" ? (
          <PlayCircleIcon className="w-5 h-5" />
        ) : res.type === "pdf" ? (
          <DocumentTextIcon className="w-5 h-5" />
        ) : (
          <span className="text-sm font-bold">T</span>
        )}
      </div>
      <div>
        <p className="font-medium text-gray-900">{res.title}</p>
        <p className="text-xs text-gray-500 uppercase">{res.type}</p>
      </div>
    </button>
  );
}

/* -------------------- Page -------------------- */

export default function Content() {
  const { user } = useAuth();
  
  // State management
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get student info from authenticated user
  const student = useMemo(() => {
    if (!user) return null;
    return {
      level: user.level || "ssc", // 'ssc' | 'hsc' | 'admission'
      year: user.year || "",      // only for ssc/hsc
      batch: user.batch || "",    // only for ssc/hsc
    };
  }, [user]);

  // Load resources from backend
  useEffect(() => {
    if (!student) return;
    
    const loadResources = async () => {
      try {
        setLoading(true);
        setError("");
        
        // Build filters based on student's enrollment
        const filters = {
          level: student.level,
        };
        
        // Add year/batch for SSC/HSC students
        if (student.level !== "admission") {
          if (student.year) filters.year = student.year;
          if (student.batch) filters.batch = student.batch;
        }
        
        const response = await resourcesAPI.getResources(filters);
        
        // Transform backend data to match expected format
        const transformedResources = response.data.map(r => ({
          _id: r.id,
          type: r.type,
          title: r.title,
          content: r.content,
          level: r.level,
          year: r.year || "",
          batch: r.batch || "",
          subject: r.subject,
          paper: r.paper,
          chapter: {
            no: r.chapterNo || 0,
            name: r.chapterName || "Untitled Chapter"
          },
        }));
        
        // For admission students, also load HSC resources
        if (student.level === "admission") {
          const hscResponse = await resourcesAPI.getResources({ level: "hsc" });
          const hscTransformed = hscResponse.data.map(r => ({
            _id: r.id,
            type: r.type,
            title: r.title,
            content: r.content,
            level: r.level,
            year: r.year || "",
            batch: r.batch || "",
            subject: r.subject,
            paper: r.paper,
            chapter: {
              no: r.chapterNo || 0,
              name: r.chapterName || "Untitled Chapter"
            },
          }));
          transformedResources.push(...hscTransformed);
        }
        
        setResources(transformedResources);
      } catch (err) {
        console.error('Failed to load resources:', err);
        setError('রিসোর্স লোড করতে সমস্যা হয়েছে');
      } finally {
        setLoading(false);
      }
    };

    loadResources();
  }, [student]);

  // Filter state
  const [selectedSub, setSelectedSub] = useState("");
  const [selectedPaper, setSelectedPaper] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");
  const [openResource, setOpenResource] = useState(null);

  // Filter resources based on selections
  const filtered = useMemo(() => {
    return resources
      .filter((r) => !selectedSub || r.subject === selectedSub)
      .filter((r) => !selectedPaper || r.paper === selectedPaper)
      .filter((r) => !selectedChapter || r.chapter.name === selectedChapter);
  }, [resources, selectedSub, selectedPaper, selectedChapter]);

  // Extract filter options from filtered data
  const subjects = useMemo(() => [...new Set(resources.map((r) => r.subject))], [resources]);
  const papers = useMemo(() => {
    if (!selectedSub) return [];
    return [...new Set(resources.filter((r) => r.subject === selectedSub).map((r) => r.paper))];
  }, [resources, selectedSub]);
  const chapters = useMemo(() => {
    if (!selectedSub || !selectedPaper) return [];
    return [
      ...new Set(
        resources
          .filter((r) => r.subject === selectedSub && r.paper === selectedPaper)
          .map((r) => r.chapter.name)
      ),
    ];
  }, [resources, selectedSub, selectedPaper]);

  // Show skeleton when not logged in
  if (!user) {
    return (
      <StudentLayout>
        {/* Login notice */}
        <div className="mb-6 p-4 rounded-lg border bg-yellow-50 border-yellow-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 bg-yellow-400 rounded-full"></div>
            <h3 className="font-medium text-yellow-900">লগইন প্রয়োজন</h3>
          </div>
          <p className="text-sm text-yellow-700">
            আপনার কোর্সের রিসোর্স দেখতে অনুগ্রহ করে লগইন করুন
          </p>
        </div>

        {/* Student info skeleton */}
        <div className="mb-6 p-4 rounded-lg border bg-gray-50">
          <h3 className="font-medium text-gray-400 mb-2">আপনার কোর্স</h3>
          <div className="text-sm text-gray-400">
            <span className="inline-block bg-gray-200 px-2 py-1 rounded mr-2 animate-pulse">
              লোড হচ্ছে...
            </span>
            <span className="inline-block bg-gray-200 px-2 py-1 rounded mr-2 animate-pulse">
              ----
            </span>
            <span className="inline-block bg-gray-200 px-2 py-1 rounded animate-pulse">
              ----
            </span>
          </div>
        </div>

        {/* Filter skeleton */}
        <div className="mb-6 p-4 rounded-lg border bg-gray-50">
          <h3 className="font-medium text-gray-400 mb-3">ফিল্টার</h3>
          <div className="grid gap-3 md:grid-cols-3">
            <select disabled className="border rounded px-3 py-2 text-sm bg-gray-100 text-gray-400">
              <option>বিষয় নির্বাচন করুন</option>
            </select>
            <select disabled className="border rounded px-3 py-2 text-sm bg-gray-100 text-gray-400">
              <option>পেপার নির্বাচন করুন</option>
            </select>
            <select disabled className="border rounded px-3 py-2 text-sm bg-gray-100 text-gray-400">
              <option>অধ্যায় নির্বাচন করুন</option>
            </select>
          </div>
        </div>

        {/* Resources skeleton grid */}
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-lg border bg-gray-50 p-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-gray-200 animate-pulse"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded mb-1 animate-pulse"></div>
                <div className="h-3 bg-gray-200 rounded w-16 animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>

        {/* Overlay message */}
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center p-4 z-10 pointer-events-none">
          <div className="bg-white rounded-xl shadow-xl p-6 text-center max-w-sm">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">অনুগ্রহ করে লগইন করুন</h3>
            <p className="text-sm text-gray-600">
              আপনার কোর্সের রিসোর্স এবং কন্টেন্ট অ্যাক্সেস করতে লগইন প্রয়োজন
            </p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  if (loading) {
    return (
      <StudentLayout>
        <div className="rounded-2xl border border-primary/20 bg-white shadow-sm p-10 text-center text-gray-500">
          <div className="animate-pulse">রিসোর্স লোড হচ্ছে...</div>
        </div>
      </StudentLayout>
    );
  }

  if (error) {
    return (
      <StudentLayout>
        <div className="rounded-2xl border border-red-200 bg-red-50 shadow-sm p-10 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      {/* Student info section */}
      {student && (
        <div className="mb-6 p-4 rounded-lg border bg-blue-50">
          <h3 className="font-medium text-blue-900 mb-2">আপনার কোর্স</h3>
          <div className="text-sm text-blue-700">
            <span className="inline-block bg-blue-100 px-2 py-1 rounded mr-2">
              {student.level === 'ssc' ? 'এসএসসি' : student.level === 'hsc' ? 'এইচএসসি' : 'ভর্তি'}
            </span>
            {student.year && (
              <span className="inline-block bg-blue-100 px-2 py-1 rounded mr-2">
                {student.year}
              </span>
            )}
            {student.batch && (
              <span className="inline-block bg-blue-100 px-2 py-1 rounded">
                {student.batch}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Filter section */}
      <div className="mb-6 p-4 rounded-lg border bg-white">
        <h3 className="font-medium text-gray-900 mb-3">ফিল্টার</h3>
        <div className="grid gap-3 md:grid-cols-3">
          <select
            value={selectedSub}
            onChange={(e) => {
              setSelectedSub(e.target.value);
              setSelectedPaper("");
              setSelectedChapter("");
            }}
            className="border rounded px-3 py-2 text-sm"
          >
            <option value="">সকল বিষয়</option>
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={selectedPaper}
            onChange={(e) => {
              setSelectedPaper(e.target.value);
              setSelectedChapter("");
            }}
            className="border rounded px-3 py-2 text-sm"
            disabled={!selectedSub}
          >
            <option value="">সকল পেপার</option>
            {papers.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <select
            value={selectedChapter}
            onChange={(e) => setSelectedChapter(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
            disabled={!selectedSub || !selectedPaper}
          >
            <option value="">সকল অধ্যায়</option>
            {chapters.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Resources grid */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((res) => (
          <ResourceCard key={res._id} res={res} onOpen={setOpenResource} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full rounded-2xl border border-primary/20 bg-white shadow-sm p-10 text-center text-gray-500">
            কোন রিসোর্স পাওয়া যায়নি।
          </div>
        )}
      </div>

      {/* Resource modal */}
      {openResource && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-5xl w-full max-h-[90vh] overflow-auto">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="text-lg font-semibold">{openResource.title}</h2>
              <button
                onClick={() => setOpenResource(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              {openResource.type === "youtube" && (
                <YouTubeEmbed url={openResource.content} title={openResource.title} />
              )}
              {openResource.type === "pdf" && <PDFViewer url={openResource.content} />}
              {openResource.type === "text" && <TextNote text={openResource.content} />}
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}