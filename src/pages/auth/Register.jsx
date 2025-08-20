import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import { register } from '../../auth/fakeauth.js';

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [err, setErr] = useState('');
  const onSubmit = (e) => { e.preventDefault(); setErr(''); try { register(form); nav('/login'); } catch (e) { setErr(e.message || 'Register failed'); } };
  return (
    <AuthLayout title="Create a new account">
      <form onSubmit={onSubmit} className="space-y-3">
        {err && <p className="text-sm text-rose-600">{err}</p>}
        <div><label className="text-xs text-white">Name</label><input className="mt-1 w-full p-2 border bg-transparent rounded" type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></div>
        <div><label className="text-xs text-white">Email</label><input className="mt-1 w-full p-2 border bg-transparent rounded" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div>
        <div><label className="text-xs text-white">Password</label><input className="mt-1 w-full p-2 border bg-transparent rounded" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" /></div>
        <div><label className="text-xs text-white mb-1 block">Role</label><div className="flex gap-3"><label className="text-sm inline-flex items-center gap-2"><input type="radio" name="role" value="student" checked={form.role === 'student'} onChange={(e) => setForm({ ...form, role: e.target.value })} />Student</label><label className="text-sm inline-flex items-center gap-2"><input type="radio" name="role" value="admin" checked={form.role === 'admin'} onChange={(e) => setForm({ ...form, role: e.target.value })} />Admin</label></div></div>
        <button className="w-full bg-primary text-white py-2 rounded hover:opacity-90" type="submit">Register</button>
        <p className="text-xs text-white text-center">Already have an account? <Link className="text-sky-400 hover:underline" to="/login">Login</Link></p>
      </form>
    </AuthLayout>
  );
}
