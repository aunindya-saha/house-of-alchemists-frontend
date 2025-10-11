import { useMemo, useState } from "react";

export default function AddChapterModal({
  isOpen,
  onClose,
  onAdd,
  subjectsByLevel,
}) {
  const [form, setForm] = useState({
    level: "ssc",
    subject: "Chemistry",
    paper: "1st",
    no: "",
    name: "",
  });

  const subjectList = useMemo(
    () => subjectsByLevel?.[form.level] || [],
    [subjectsByLevel, form.level]
  );

  if (!isOpen) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!form.no || !form.name) return;
    onAdd({
      level: form.level,
      subject: form.subject,
      paper: form.paper,
      no: form.no,
      name: form.name,
    });
    onClose();
    setForm((f) => ({ ...f, no: "", name: "" }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <form
        onSubmit={submit}
        className="bg-white w-full max-w-md p-5 rounded shadow space-y-3"
      >
        <h3 className="text-lg font-semibold">অধ্যায় যোগ</h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-700">Level</label>
            <select
              className="mt-1 w-full p-2 border rounded"
              value={form.level}
              onChange={(e) =>
                setForm({ ...form, level: e.target.value, subject: "Chemistry" })
              }
            >
              <option value="ssc">SSC</option>
              <option value="hsc">HSC</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-gray-700">Paper</label>
            <select
              className="mt-1 w-full p-2 border rounded"
              value={form.paper}
              onChange={(e) => setForm({ ...form, paper: e.target.value })}
            >
              <option value="1st">1st Paper</option>
              <option value="2nd">2nd Paper</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs text-gray-700">Subject</label>
          <select
            className="mt-1 w-full p-2 border rounded"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          >
            {subjectList.map((s) => (
              <option value={s} key={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-700">Chapter No</label>
            <input
              className="mt-1 w-full p-2 border rounded"
              type="number"
              min="1"
              value={form.no}
              onChange={(e) => setForm({ ...form, no: e.target.value })}
              placeholder="e.g., 3"
              required
            />
          </div>
          <div>
            <label className="text-xs text-gray-700">Chapter Name</label>
            <input
              className="mt-1 w-full p-2 border rounded"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Chapter title"
              required
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            className="px-3 py-2 border rounded"
            onClick={onClose}
          >
            বাতিল
          </button>
          <button
            type="submit"
            className="px-3 py-2 bg-primary text-white rounded hover:bg-secondary"
          >
            অধ্যায় যোগ করুন
          </button>
        </div>
      </form>
    </div>
  );
}
