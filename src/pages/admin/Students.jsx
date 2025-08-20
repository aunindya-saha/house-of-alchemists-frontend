import { useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout.jsx";

const MOCK_STUDENTS = [
  { id: "U1001", name: "Nusrat Jahan", email: "nusrat@example.com", class: "SSC", joinedAt: "2025-07-02", examsTaken: 5, avgScore: 72 },
  { id: "U1002", name: "Farhan Rahman", email: "farhan@example.com", class: "HSC", joinedAt: "2025-06-20", examsTaken: 3, avgScore: 66 },
  { id: "U1003", name: "Aisha Karim", email: "aisha@example.com", class: "SSC", joinedAt: "2025-06-25", examsTaken: 8, avgScore: 81 },
  { id: "U1004", name: "Tahmid Hasan", email: "tahmid@example.com", class: "HSC", joinedAt: "2025-07-12", examsTaken: 2, avgScore: 59 },
];

export default function Students() {
  const [query, setQuery] = useState("");
  const [klass, setKlass] = useState("all");
  const [drawer, setDrawer] = useState(null);
  const filtered = useMemo(() => MOCK_STUDENTS.filter((s) => { const mc = klass === "all" || s.class === klass; const q = query.toLowerCase(); const mq = s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || s.id.toLowerCase().includes(q); return mc && mq; }), [query, klass]);
  return (
    <AdminLayout>
      <div className="flex items-start justify-between mb-4">
  <h1 className="text-2xl font-bold text-indigo-700">👩‍🎓 শিক্ষার্থী</h1>
  <div className="text-sm text-gray-600">মোট: <span className="font-semibold">{filtered.length}</span></div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
  <input className="w-full sm:w-1/2 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-primary-300" placeholder="🔍 নাম, ইমেইল বা আইডি দিয়ে খুঁজুন" value={query} onChange={(e) => setQuery(e.target.value)} />
  <select className="w-full sm:w-40 p-2 border rounded" value={klass} onChange={(e) => setKlass(e.target.value)}><option value="all">সব ক্লাস</option><option value="SSC">SSC</option><option value="HSC">HSC</option></select>
      </div>
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
  <div className="grid grid-cols-12 px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-50"><div className="col-span-2">আইডি</div><div className="col-span-3">নাম</div><div className="col-span-3">ইমেইল</div><div className="col-span-1">ক্লাস</div><div className="col-span-1 text-center">পরীক্ষা</div><div className="col-span-2 text-center">গড় স্কোর</div></div>
        {filtered.map((s) => (
          <button key={s.id} onClick={() => setDrawer(s)} className="w-full text-left grid grid-cols-12 px-4 py-3 border-t hover:bg-gray-50 transition">
            <div className="col-span-2 font-mono text-xs text-gray-700">{s.id}</div>
            <div className="col-span-3 font-medium text-gray-900">{s.name}</div>
            <div className="col-span-3 text-gray-700">{s.email}</div>
            <div className="col-span-1"><span className={`text-xs px-2 py-0.5 rounded-full ${s.class === "SSC" ? "bg-cyan-100 text-cyan-700" : "bg-indigo-100 text-indigo-700"}`}>{s.class}</span></div>
            <div className="col-span-1 text-center text-gray-700">{s.examsTaken}</div>
            <div className="col-span-2 text-center"><span className={`text-xs px-2 py-0.5 rounded-full ${s.avgScore >= 75 ? "bg-green-100 text-green-700" : s.avgScore >= 60 ? "bg-amber-100 text-amber-700" : "bg-rose-100 text-rose-700"}`}>{s.avgScore}%</span></div>
          </button>
        ))}
    {filtered.length === 0 && (<div className="p-6 text-center text-gray-500">কোন শিক্ষার্থী পাওয়া যায়নি।</div>)}
      </div>
      {drawer && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setDrawer(null)} />
          <div className="w-full sm:w-[420px] h-full bg-white shadow-xl p-6 overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div><h2 className="text-lg font-semibold text-gray-900">{drawer.name}</h2><p className="text-sm text-gray-600">{drawer.email}</p></div>
              <button onClick={() => setDrawer(null)} className="text-gray-500 hover:text-gray-700">✖</button>
            </div>
            <div className="space-y-3 text-sm">
      <div className="flex justify-between"><span className="text-gray-500">স্টুডেন্ট আইডি:</span><span className="font-mono">{drawer.id}</span></div>
      <div className="flex justify-between"><span className="text-gray-500">ক্লাস:</span><span className="font-medium">{drawer.class}</span></div>
      <div className="flex justify-between"><span className="text-gray-500">যোগদান:</span><span>{drawer.joinedAt}</span></div>
      <div className="flex justify-between"><span className="text-gray-500">পরীক্ষা দিয়েছে:</span><span>{drawer.examsTaken}</span></div>
      <div className="flex justify-between"><span className="text-gray-500">গড় স্কোর:</span><span>{drawer.avgScore}%</span></div>
            </div>
            <hr className="my-4" />
            <div className="space-y-2">
      <button className="w-full bg-primary text-white px-4 py-2 rounded hover:opacity-90">চেষ্টাগুলো দেখুন</button>
      <button className="w-full bg-amber-100 text-amber-800 px-4 py-2 rounded hover:bg-amber-200">রিভিউর জন্য চিহ্নিত</button>
      <button className="w-full bg-rose-100 text-rose-700 px-4 py-2 rounded hover:bg-rose-200">শিক্ষার্থী মুছুন</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

