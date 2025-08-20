import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HomeIcon, BookOpenIcon, ClipboardDocumentListIcon, ChatBubbleLeftRightIcon, TrophyIcon, UserCircleIcon, InformationCircleIcon, Bars3Icon, XMarkIcon, AcademicCapIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

// Bangla labels (username remains English as provided)
const MENU = [
  { name: 'ড্যাশবোর্ড', path: '/student/studentDashboard', Icon: HomeIcon },
  { name: 'পড়ার উপকরণ', path: '/student/content', Icon: BookOpenIcon },
  { name: 'পরীক্ষা', path: '/student/exams', Icon: ClipboardDocumentListIcon },
  { name: 'ব্লগ / প্রশ্নোত্তর', path: '/student/blogs', Icon: ChatBubbleLeftRightIcon },
  { name: 'ফলাফল', path: '/student/results', Icon: TrophyIcon },
  { name: 'প্রোফাইল', path: '/student/profile', Icon: UserCircleIcon },
  { name: 'সম্পর্কে', path: '/student/about', Icon: InformationCircleIcon },
];

export default function StudentLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const student = { name: 'Nusrat', klass: 'SSC' };
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');
  const NavItem = ({ name, path, Icon }) => { const active = isActive(path); return (<Link to={path} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined} className={`group flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium outline-none transition ${active ? 'bg-primary/10 text-primary' : 'text-gray-700 hover:bg-gray-100 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/30'}`}><Icon className={`w-5 h-5 ${active ? 'text-primary' : 'text-gray-500 group-hover:text-primary'}`} /><span className="truncate">{name}</span></Link>); };
  const handleLogout = () => { localStorage.clear(); navigate('/', { replace: true }); };
  return (
  <div className="min-h-screen bg-gray-50 flex text-gray-900">
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 h-screen bg-white border-r border-gray-200 flex-col text-gray-900">
        <div className="h-16 px-4 flex items-center gap-2 border-b">
          <AcademicCapIcon className="w-6 h-6 text-secondary" />
          <span className="font-extrabold text-lg">House of Alchemists</span>
        </div>
        <div className="p-4 flex-1 flex flex-col">
          <div className="mb-5">
            <p className="text-sm text-gray-600">ব্যবহারকারী</p>
            <p className="font-semibold">{student.name}</p>
            <span className="inline-flex mt-1 text-xs px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-100">ক্লাস: {student.klass}</span>
          </div>
          <nav className="flex flex-col gap-2 mb-5">{MENU.map((m) => (<NavItem key={m.path} {...m} />))}</nav>
          <button onClick={handleLogout} className="mt-auto w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-primary/30">
            <ArrowRightOnRectangleIcon className="w-5 h-5" /> লগআউট
          </button>
        </div>
      </aside>

      <div className="md:hidden fixed inset-x-0 top-0 h-14 bg-white border-b border-gray-200 z-40 flex items-center justify-between px-4 text-gray-900">
        <div className="flex items-center gap-3">
          <button className="p-2 rounded-lg hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-primary/30" onClick={() => setOpen(true)} aria-label="Open menu">
            <Bars3Icon className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <AcademicCapIcon className="w-5 h-5 text-secondary" />
            <span className="font-semibold">HoA • Student</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
            <span className="hidden xs:inline-flex text-xs px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-100">ক্লাস: {student.klass}</span>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-primary/30"
            aria-label="Logout"
            title="Logout"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
          <div className="w-72 h-full bg-white border-l border-gray-200 shadow-xl p-4 flex flex-col text-gray-900">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AcademicCapIcon className="w-6 h-6 text-secondary" />
                <span className="font-extrabold">HoA</span>
              </div>
              <button className="p-2 rounded-lg hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-primary/30" onClick={() => setOpen(false)} aria-label="Close menu">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="mb-4">
              <p className="text-sm text-gray-600">Hi, {student.name}</p>
              <span className="inline-flex text-xs px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-100">Class: {student.klass}</span>
            </div>
            <nav className="flex flex-col gap-2">{MENU.map((m) => (<NavItem key={m.path} {...m} />))}</nav>
            <div className="mt-auto pt-4 border-t">
              <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-primary/30">
                <ArrowRightOnRectangleIcon className="w-5 h-5" />Logout
              </button>
            </div>
          </div>
        </div>
      )}

  <main className="flex-1 min-h-screen bg-gray-50 md:ml-64">
        <div className="md:hidden h-14" />
  <div className="max-w-6xl mx-auto p-4 sm:p-6 text-gray-900">{children}</div>
      </main>
    </div>
  );
}
