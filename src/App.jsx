import {
  BrowserRouter as Router,
  Routes,
  Route,
} from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import Resources from './pages/admin/Resources.jsx';
import Exams from './pages/admin/Exams.jsx';
import QuestionsModeration from './pages/admin/QuestionsModeration.jsx';
import Students from './pages/admin/Students.jsx';
import Entry from './pages/Entry.jsx';
import Content from './pages/student/Content.jsx';
import StudentExams from './pages/student/StudentExams.jsx';
import StudentBlogs from './pages/student/StudentBlogs.jsx';
import StudentResults from './pages/student/StudentResults.jsx';
import StudentProfile from './pages/student/StudentProfile.jsx';
import StudentAbout from './pages/student/StudentAbout.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Entry />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          {/* Admin Pages */}
          <Route path="/admin/adminDashboard" element={<AdminDashboard />} />
          <Route path="/admin/resources" element={<Resources />} />
          <Route path="/admin/exams" element={<Exams />} />
          <Route path="/admin/questions" element={<QuestionsModeration />} />
          <Route path="/admin/students" element={<Students />} />
          {/* Student Pages */}
          <Route path="/student/studentDashboard" element={<StudentDashboard />} />
          <Route path="/student/content" element={<Content />} />
          <Route path="/student/exams" element={<StudentExams />} />
          <Route path="/student/blogs" element={<StudentBlogs />} />
          <Route path="/student/results" element={<StudentResults />} />
          <Route path="/student/profile" element={<StudentProfile />} />
          <Route path="/student/about" element={<StudentAbout />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
