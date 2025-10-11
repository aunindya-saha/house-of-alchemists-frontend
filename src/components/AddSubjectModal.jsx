import { useState } from "react";

export default function AddSubjectModal({ isOpen, onClose, onAdd }) {
  const [form, setForm] = useState({ level: "ssc", name: "" });
  if (!isOpen) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onAdd({ level: form.level, name: form.name.trim() });
    onClose();
    setForm({ level: "ssc", name: "" });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <form
        onSubmit={submit}
        className="bg-white w-full max-w-sm p-5 rounded shadow space-y-3"
      >
        <h3 className="text-lg font-semibold">বিষয় যোগ</h3>

        <div>
          <label className="text-xs text-gray-700">Level</label>
          <select
            className="mt-1 w-full p-2 border rounded"
            value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value })}
          >
            <option value="ssc">SSC</option>
            <option value="hsc">HSC</option>
          </select>
        </div>

        <div>
          <label className="text-xs text-gray-700">Subject Name</label>
          <input
            className="mt-1 w-full p-2 border rounded"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Chemistry"
            required
          />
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
            className="px-3 py-2 bg-emerald-600 text-white rounded hover:opacity-90"
          >
            বিষয় যোগ করুন
          </button>
        </div>
      </form>
    </div>
  );
}
