import React from 'react';
import './index.css'; // or './main.css' depending on your file
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import PrivateRoute from './components/PrivateRoute';
import StudentRegister from './pages/StudentRegister';
import StaffRegister from './pages/StaffRegister';
import AssessmentForm from './pages/AssessmentForm';
import AttendanceForm from './pages/AttendanceForm';
import AttendanceHistory from './pages/AttendanceHistory';

const App = () => (
  <Router>
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/student-register" element={<StudentRegister />} />
        <Route path="/staff-register" element={<StaffRegister />} />

        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <AdminDashboard />
            </PrivateRoute>
          }
        />
        <Route path="/assessment" element={<AssessmentForm />} />

        <Route path="/attendance" element={<AttendanceForm />} />
        <Route path="/history" element={<AttendanceHistory />} />

      </Routes>
    </AuthProvider>
  </Router>
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
