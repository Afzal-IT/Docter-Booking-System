import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppSettingsProvider } from './context/AppSettingsContext';

import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import ScrollToTop from './components/common/ScrollToTop';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Doctors from './pages/Doctors';
import DoctorProfile from './pages/DoctorProfile';
import MyAppointments from './pages/MyAppointments';
import MyPrescriptions from './pages/MyPrescriptions';
import Notifications from './pages/Notifications';
import BookAppointment from './pages/BookAppointment';
import DoctorProfilePage from './pages/doctor/DoctorProfile';
import Footer from './components/common/Footer';

import DoctorDashboard from './pages/doctor/DoctorDashboard';
import ManageSlots from './pages/doctor/ManageSlots';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import Earnings from './pages/doctor/Earnings';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDoctors from './pages/admin/ManageDoctors';
import ManageUsers from './pages/admin/ManageUsers';
import ManageAppointments from './pages/admin/ManageAppointments';
import Settings from './pages/admin/Settings';
import UserProfile from './pages/UserProfile';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppSettingsProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Navbar />
          <main className="min-h-screen">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/register/doctor" element={<Register isDoctor />} />
              <Route path="/doctors" element={<ProtectedRoute roles={['user']}><Doctors /></ProtectedRoute>} />
              <Route path="/doctors/:id" element={<ProtectedRoute roles={['user']}><DoctorProfile /></ProtectedRoute>} />

              <Route path="/appointments" element={<ProtectedRoute roles={['user']}><MyAppointments /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute roles={['user']}><UserProfile /></ProtectedRoute>} />
              <Route path="/prescriptions" element={<ProtectedRoute roles={['user']}><MyPrescriptions /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

              <Route path="/doctor/dashboard" element={<ProtectedRoute roles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
              <Route path="/doctor/slots" element={<ProtectedRoute roles={['doctor']}><ManageSlots /></ProtectedRoute>} />
              <Route path="/doctor/appointments" element={<ProtectedRoute roles={['doctor']}><DoctorAppointments /></ProtectedRoute>} />
              <Route path="/doctor/earnings" element={<ProtectedRoute roles={['doctor']}><Earnings /></ProtectedRoute>} />

              <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/doctors" element={<ProtectedRoute roles={['admin']}><ManageDoctors /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><ManageUsers /></ProtectedRoute>} />
              <Route path="/admin/appointments" element={<ProtectedRoute roles={['admin']}><ManageAppointments /></ProtectedRoute>} />
              <Route path="/admin/settings" element={<ProtectedRoute roles={['admin']}><Settings /></ProtectedRoute>} />
              <Route path="/book/:id" element={<ProtectedRoute roles={['user']}><BookAppointment /></ProtectedRoute>} />
              <Route path="/doctor/profile" element={<ProtectedRoute roles={['doctor']}><DoctorProfilePage /></ProtectedRoute>} />
            </Routes>
            <Footer />
          </main>
          <ToastContainer position="top-right" autoClose={3000} theme="colored" />
        </BrowserRouter>
        </AppSettingsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;