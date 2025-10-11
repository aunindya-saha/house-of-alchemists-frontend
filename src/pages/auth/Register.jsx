import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';

export default function Register() {
  const nav = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    level: 'ssc',   // 'ssc' | 'hsc' | 'admission'
    year: ''        // only required for ssc/hsc
  });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  // Recent year options (current year and previous 7)
  const years = useMemo(() => {
    const now = new Date().getFullYear();
    return Array.from({ length: 3 }, (_, i) => String(now + 1+ i));
  }, []);

  const showLevel = form.role === 'student';
  const needsYear = showLevel && (form.level === 'ssc' || form.level === 'hsc');

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);

    // Basic validation for level/year
    if (showLevel && !form.level) {
      setErr('Please select your level (SSC, HSC, or Admission).');
      setLoading(false);
      return;
    }
    if (needsYear && !form.year) {
      setErr(`Please select your ${form.level.toUpperCase()} year.`);
      setLoading(false);
      return;
    }

    try {
      await register(form);
      // Navigate based on role after successful registration
      const redirectPath = form.role === 'admin' ? '/admin/adminDashboard' : '/student/studentDashboard';
      nav(redirectPath);
    } catch (error) {
      setErr(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create a new account">
      <form onSubmit={onSubmit} className="space-y-3">
        {err && <p className="text-sm text-rose-600">{err}</p>}

        <div>
          <label className="text-xs text-white">Name</label>
          <input
            className="mt-1 w-full p-2 border bg-transparent rounded"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
            required
          />
        </div>

        <div>
          <label className="text-xs text-white">Email</label>
          <input
            className="mt-1 w-full p-2 border bg-transparent rounded"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            required
          />
        </div>

        <div>
          <label className="text-xs text-white">Password</label>
          <input
            className="mt-1 w-full p-2 border bg-transparent rounded"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
            minLength={6}
            required
          />
        </div>

        {/* Role */}
        <div>
          <label className="text-xs text-white mb-1 block">Role</label>
          <div className="flex gap-3">
            <label className="text-sm inline-flex items-center gap-2">
              <input
                type="radio"
                name="role"
                value="student"
                checked={form.role === 'student'}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              />
              Student
            </label>
            <label className="text-sm inline-flex items-center gap-2">
              <input
                type="radio"
                name="role"
                value="admin"
                checked={form.role === 'admin'}
                onChange={(e) => setForm({ ...form, role: e.target.value, /* clear level/year for admins */ year: '', level: 'ssc' })}
              />
              Admin
            </label>
          </div>
        </div>

        {/* Level (SSC/HSC/Admission) only for Students */}
        {showLevel && (
          <div>
            <label className="text-xs text-white mb-1 block">Level</label>
            <div className="flex flex-wrap gap-3">
              <label className="text-sm inline-flex items-center gap-2">
                <input
                  type="radio"
                  name="level"
                  value="ssc"
                  checked={form.level === 'ssc'}
                  onChange={(e) => setForm({ ...form, level: e.target.value, year: '' })}
                />
                SSC
              </label>
              <label className="text-sm inline-flex items-center gap-2">
                <input
                  type="radio"
                  name="level"
                  value="hsc"
                  checked={form.level === 'hsc'}
                  onChange={(e) => setForm({ ...form, level: e.target.value, year: '' })}
                />
                HSC
              </label>
              <label className="text-sm inline-flex items-center gap-2">
                <input
                  type="radio"
                  name="level"
                  value="admission"
                  checked={form.level === 'admission'}
                  onChange={(e) => setForm({ ...form, level: e.target.value, year: '' })}
                />
                Admission
              </label>
            </div>
          </div>
        )}

        {/* Year (only for SSC/HSC) */}
        {needsYear && (
          <div>
            <label className="text-xs text-white mb-1 block">
              {form.level.toUpperCase()} Year
            </label>
            <select
              className="mt-1 w-full p-2 border bg-gray-800 text-white rounded focus:bg-gray-700"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              required={needsYear}
            >
              <option value="" disabled className="bg-gray-800 text-gray-400">
                Select year
              </option>
              {years.map((y) => (
                <option key={y} value={y} className="bg-gray-800 text-white">
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}

        <button 
          className="w-full bg-primary text-white py-2 rounded hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed" 
          type="submit"
          disabled={loading}
        >
          {loading ? 'Registering...' : 'Register'}
        </button>

        <p className="text-xs text-white text-center">
          Already have an account?{' '}
          <Link className="text-sky-400 hover:underline" to="/login">
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
