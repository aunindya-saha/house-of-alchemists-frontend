import { useState } from 'react';

export default function AddResourceModal({ isOpen, onClose, onAdd, defaults = {} }) {
  const [form, setForm] = useState({
    type: 'pdf',
    title: '',
    content: '',
    level: defaults.level || 'ssc',
    year: defaults.year || '',
    subject: defaults.subject || 'Chemistry',
    paper: defaults.paper || '1st',
    chapterId: defaults.chapterId || '',
    batch: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      setError('Title and content are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Prepare resource data for backend
      const resourceData = {
        type: form.type,
        title: form.title.trim(),
        content: form.content.trim(),
        level: form.level,
        year: form.year || null,
        subject: form.subject,
        paper: form.paper,
        chapterId: form.chapterId || null,
        batch: form.batch || null,
      };

      await onAdd(resourceData);
      onClose();
      // Reset form
      setForm({
        type: 'pdf',
        title: '',
        content: '',
        level: defaults.level || 'ssc',
        year: defaults.year || '',
        subject: defaults.subject || 'Chemistry',
        paper: defaults.paper || '1st',
        chapterId: defaults.chapterId || '',
        batch: '',
      });
    } catch (err) {
      setError(err.message || 'Failed to add resource');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const { years = [], subjectsByLevel = {}, chaptersByLevel = {} } = defaults;
  const isStudentLevel = form.level === 'ssc' || form.level === 'hsc';
  const levelKey = form.level === 'admission' ? 'hsc' : form.level;
  const subjectList = subjectsByLevel[levelKey] || [];
  const chapterList = chaptersByLevel[levelKey]?.[form.subject]?.[form.paper] || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md space-y-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl text-center text-gray-900 font-bold">নতুন রিসোর্স যোগ</h2>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Resource Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">রিসোর্সের ধরন</label>
            <select 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500" 
              value={form.type} 
              onChange={(e) => setForm({...form, type: e.target.value})}
            >
              <option value="pdf">PDF</option>
              <option value="youtube">YouTube</option>
              <option value="text">টেক্সট নোট</option>
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">শিরোনাম</label>
            <input 
              type="text" 
              placeholder="রিসোর্সের শিরোনাম" 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500" 
              value={form.title} 
              onChange={(e) => setForm({...form, title: e.target.value})} 
              required
            />
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {form.type === 'text' ? 'টেক্সট কনটেন্ট' : 'কনটেন্ট URL'}
            </label>
            {form.type === 'text' ? (
              <textarea 
                placeholder="টেক্সট নোট লিখুন" 
                className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500" 
                rows={4} 
                value={form.content} 
                onChange={(e) => setForm({...form, content: e.target.value})} 
                required
              />
            ) : (
              <input 
                type="url" 
                placeholder={form.type === 'pdf' ? 'PDF লিংক' : 'YouTube লিংক'} 
                className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500" 
                value={form.content} 
                onChange={(e) => setForm({...form, content: e.target.value})} 
                required
              />
            )}
          </div>

          {/* Level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">লেভেল</label>
            <select 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500" 
              value={form.level} 
              onChange={(e) => setForm({...form, level: e.target.value, year: '', subject: subjectsByLevel[e.target.value === 'admission' ? 'hsc' : e.target.value]?.[0] || 'Chemistry'})}
            >
              <option value="ssc">SSC</option>
              <option value="hsc">HSC</option>
              <option value="admission">Admission</option>
            </select>
          </div>

          {/* Year (for SSC/HSC) */}
          {isStudentLevel && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">বছর (ঐচ্ছিক)</label>
              <select 
                className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500" 
                value={form.year} 
                onChange={(e) => setForm({...form, year: e.target.value})}
              >
                <option value="">সিলেক্ট করুন</option>
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          )}

          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">বিষয়</label>
            <select 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500" 
              value={form.subject} 
              onChange={(e) => setForm({...form, subject: e.target.value, chapterId: ''})}
            >
              {subjectList.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Paper */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">পেপার</label>
            <select 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500" 
              value={form.paper} 
              onChange={(e) => setForm({...form, paper: e.target.value, chapterId: ''})}
            >
              <option value="1st">1st Paper</option>
              <option value="2nd">2nd Paper</option>
            </select>
          </div>

          {/* Chapter */}
          {chapterList.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">অধ্যায়</label>
              <select 
                className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500" 
                value={form.chapterId} 
                onChange={(e) => setForm({...form, chapterId: e.target.value})}
              >
                <option value="">সিলেক্ট করুন</option>
                {chapterList.map((c) => (
                  <option key={c.id} value={c.id}>
                    অধ্যায় {c.no}: {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Batch (optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ব্যাচ (ঐচ্ছিক)</label>
            <input 
              type="text" 
              placeholder="ব্যাচের নাম" 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500" 
              value={form.batch} 
              onChange={(e) => setForm({...form, batch: e.target.value})} 
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button 
              type="button"
              className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:underline" 
              onClick={onClose}
              disabled={loading}
            >
              বাতিল
            </button>
            <button 
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50 disabled:cursor-not-allowed" 
              disabled={loading}
            >
              {loading ? 'যোগ করা হচ্ছে...' : 'রিসোর্স যোগ করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
