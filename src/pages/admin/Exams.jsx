import { useState } from "react";
import AdminLayout from "../../layouts/AdminLayout.jsx";

export default function Exams() {
  const [exams, setExams] = useState([
    {
      title: "SSC 1st Paper - Chapter 5 Quiz",
      duration: 30,
      chapter: "Chapter 5",
      status: "draft",
      tags: ["Organic", "Model Test"],
      difficulty: "Medium",
      startTime: "2025-08-10T10:00",
      endTime: "2025-08-10T11:00",
      questions: [],
      results: [
        { student: "Nusrat", score: 8, timeSpent: 22 },
        { student: "Farhan", score: 6, timeSpent: 28 },
      ],
    },
  ]);
  const [search, setSearch] = useState("");
  const [selectedExam, setSelectedExam] = useState(null);
  const [questionStep, setQuestionStep] = useState(0);
  const [questionData, setQuestionData] = useState({
    type: "mcq",
    text: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    correctAnswers: [],
    explanation: "",
  });
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    duration: "",
    chapter: "",
    status: "draft",
    tags: "",
    difficulty: "Easy",
    startTime: "",
    endTime: "",
  });
  const filteredExams = exams.filter((e) => e.title.toLowerCase().includes(search.toLowerCase()));
  const handleAddExam = () => {
    if (!form.title || !form.duration || !form.chapter) return;
    const newExam = {
      title: form.title,
      duration: parseInt(form.duration),
      chapter: form.chapter,
      status: form.status,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      difficulty: form.difficulty,
      startTime: form.startTime,
      endTime: form.endTime,
      questions: [],
      results: [],
    };
    setExams([...exams, newExam]);
    setForm({ title: "", duration: "", chapter: "", status: "draft", tags: "", difficulty: "Easy", startTime: "", endTime: "" });
    setShowModal(false);
  };
  const getExamStatusLabel = (start, end) => {
    const now = new Date();
    const s = new Date(start);
    const e = new Date(end);
    if (now < s) return { label: "Upcoming", color: "bg-blue-100 text-blue-700" };
    if (now > e) return { label: "Closed", color: "bg-gray-300 text-gray-700" };
    return { label: "Ongoing", color: "bg-green-100 text-green-700" };
  };
  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
  <h1 className="text-2xl font-bold text-gray-900">📘 পরীক্ষা পরিচালনা</h1>
        <button className="bg-primary text-white px-4 py-2 rounded shadow hover:bg-secondary transition" onClick={() => setShowModal(true)}>+ নতুন পরীক্ষা তৈরি</button>
      </div>
  <input type="text" placeholder="🔍 শিরোনাম দিয়ে পরীক্ষা খুঁজুন..." className="w-full p-2 border rounded mb-4 focus:outline-none focus:ring-2 focus:ring-accent" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredExams.map((exam, index) => (
          <div key={index} className="p-5 bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-200">
            <div className="flex items-center flex-wrap gap-2 text-xs mb-2">
              <span className={`px-2 py-0.5 rounded-full font-medium ${exam.status === "published" ? "bg-green-100 border text-green-700" : "bg-yellow-100 border text-yellow-800"}`}>{exam.status}</span>
              <span className={`px-2 py-0.5 rounded-full font-medium ${exam.difficulty === "Easy" ? "bg-blue-100 text-blue-700" : exam.difficulty === "Medium" ? "bg-yellow-100 border text-yellow-700" : "bg-red-100 border text-red-700"}`}>{exam.difficulty}</span>
              {exam.tags?.map((tag, i) => (<span key={i} className="bg-gray-100 border text-gray-700 px-2 py-0.5 rounded-full">#{tag}</span>))}
            </div>
            <p className="text-sm text-gray-600 mb-1">⏱️ Duration: <span className="font-medium">{exam.duration} mins</span></p>
            {exam.startTime && exam.endTime && (
              <p className="text-sm"><span className={`inline-block border px-2 py-0.5 rounded-full text-xs font-semibold ${getExamStatusLabel(exam.startTime, exam.endTime).color}`}>{getExamStatusLabel(exam.startTime, exam.endTime).label}</span></p>
            )}
            <div className="flex flex-wrap gap-2 mt-3">
              <button className="text-sm text-blue-600 hover:underline" onClick={() => alert("Edit feature coming soon!")}>✏️ এডিট</button>
              <button className="text-sm text-orange-600 hover:underline" onClick={() => { const original = exams[index]; const cloned = { ...original, title: `${original.title} (কপি)`, results: [] }; setExams([...exams, cloned]); }}>📤 কপি</button>
              <button className="text-sm text-red-600 hover:underline" onClick={() => { const updated = [...exams]; updated.splice(index, 1); setExams(updated); }}>🗑️ মুছুন</button>
              <button className="text-sm text-purple-600 hover:underline" onClick={() => { setSelectedExam(index); setQuestionStep(0); setQuestionData({ type: "mcq", text: "", options: ["", "", "", ""], correctAnswer: "", correctAnswers: [], explanation: "" }); }}>➕ প্রশ্ন যোগ</button>
            </div>
          </div>
        ))}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-md w-[500px] transform transition-all scale-100">
            <h2 className="text-xl text-center text-primary font-bold mb-4">নতুন পরীক্ষা তৈরি</h2>
            <input type="text" placeholder="পরীক্ষার শিরোনাম" className="w-full p-2 border mb-2 rounded" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <input type="number" placeholder="সময় (মিনিট)" className="w-full p-2 border mb-2 rounded" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
            <input type="text" placeholder="অধ্যায়" className="w-full p-2 border mb-2 rounded" value={form.chapter} onChange={(e) => setForm({ ...form, chapter: e.target.value })} />
            <select className="w-full p-2 border mb-2 rounded" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="draft">ড্রাফট</option><option value="published">প্রকাশিত</option>
            </select>
            <input type="text" placeholder="ট্যাগ (কমা দ্বারা পৃথক)" className="w-full p-2 border mb-2 rounded" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
            <select className="w-full p-2 border mb-2 rounded" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
              <option value="Easy">সহজ</option><option value="Medium">মাঝারি</option><option value="Hard">কঠিন</option>
            </select>
            <input type="datetime-local" className="w-full p-2 border mb-2 rounded" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
            <input type="datetime-local" className="w-full p-2 border mb-4 rounded" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
            <div className="flex justify-end gap-2">
              <button className="text-red-700 hover:underline" onClick={() => setShowModal(false)}>বাতিল</button>
              <button className="bg-primary hover:bg-secondary text-white px-4 py-2 rounded" onClick={handleAddExam}>সংরক্ষণ</button>
            </div>
          </div>
        </div>
      )}
      {selectedExam !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-md w-[500px]">
            <h2 className="text-xl font-bold mb-4">প্রশ্ন যোগ: {exams[selectedExam].title}</h2>
            <div className="space-y-3">
              <select className="w-full p-2 border rounded mb-2" value={questionData.type} onChange={(e) => setQuestionData({ ...questionData, type: e.target.value })}>
                <option value="mcq">বহুনির্বাচনী (একটি)</option><option value="checkbox">বহুনির্বাচনী (একাধিক)</option><option value="short">সংক্ষিপ্ত উত্তর</option><option value="long">দীর্ঘ উত্তর</option><option value="numeric">সংখ্যা</option>
              </select>
              {["mcq", "checkbox"].includes(questionData.type) && (<>{questionData.options.map((opt, idx) => (<input key={idx} type="text" placeholder={`Option ${idx + 1}`} className="w-full p-2 border rounded mb-2" value={opt} onChange={(e) => { const opts = [...questionData.options]; opts[idx] = e.target.value; setQuestionData({ ...questionData, options: opts }); }} />))}{questionData.type === "mcq" ? (<input type="text" placeholder="Correct Answer" className="w-full p-2 border mb-2 rounded" value={questionData.correctAnswer} onChange={(e) => setQuestionData({ ...questionData, correctAnswer: e.target.value })} />) : (<input type="text" placeholder="Correct Answers (comma-separated)" className="w-full p-2 border mb-2 rounded" value={questionData.correctAnswers?.join(", ")} onChange={(e) => setQuestionData({ ...questionData, correctAnswers: e.target.value.split(",").map((a) => a.trim()) })} />)}</>)}
              {["short", "long", "numeric"].includes(questionData.type) && (<input type="text" placeholder="Expected Answer" className="w-full p-2 border mb-2 rounded" value={questionData.correctAnswer} onChange={(e) => setQuestionData({ ...questionData, correctAnswer: e.target.value })} />)}
              <input type="text" placeholder="সঠিক উত্তর" className="w-full p-2 border rounded" value={questionData.correctAnswer} onChange={(e) => setQuestionData({ ...questionData, correctAnswer: e.target.value })} />
              <textarea placeholder="ব্যাখ্যা" className="w-full p-2 border rounded" rows={3} value={questionData.explanation} onChange={(e) => setQuestionData({ ...questionData, explanation: e.target.value })} />
              <div className="flex justify-end gap-2 mt-4">
                <button className="text-gray-600 hover:underline" onClick={() => setSelectedExam(null)}>বাতিল</button>
                <button className="bg-green-600 text-white px-4 py-2 rounded" onClick={() => { if (!questionData.text || (["mcq", "checkbox"].includes(questionData.type) && questionData.options.some((o) => !o))) { alert("অনুগ্রহ করে প্রশ্ন ও সব অপশন পূরণ করুন"); return; } setQuestionStep(questionStep + 1); setQuestionData({ text: "", options: ["", "", "", ""], correctAnswer: "", correctAnswers: [], explanation: "" }); }}>প্রশ্ন #{questionStep + 1} সংরক্ষণ</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

