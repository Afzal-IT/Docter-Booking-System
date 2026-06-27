import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiHome, FiCalendar, FiFileText, FiBell, FiSettings,
  FiUsers, FiUserCheck, FiDollarSign, FiClock, FiLogOut,
  FiX, FiActivity, FiUser,
} from 'react-icons/fi';

const getInitials = (name = '') =>
  name.trim().split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

const Sidebar = ({ isOpen, onClose, role }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const menuItems = {
    user: [
      { path: '/', icon: <FiHome />, label: 'Home' },
      { path: '/doctors', icon: <FiUsers />, label: 'Find Doctors' },
      { path: '/appointments', icon: <FiCalendar />, label: 'My Appointments' },
      { path: '/prescriptions', icon: <FiFileText />, label: 'Prescriptions' },
      { path: '/notifications', icon: <FiBell />, label: 'Notifications' },
    ],
    doctor: [
      { path: '/doctor/dashboard', icon: <FiHome />, label: 'Dashboard' },
      { path: '/doctor/appointments', icon: <FiCalendar />, label: 'Appointments' },
      { path: '/doctor/slots', icon: <FiClock />, label: 'Manage Slots' },
      { path: '/doctor/earnings', icon: <FiDollarSign />, label: 'Earnings' },
      { path: '/doctor/profile', icon: <FiUserCheck />, label: 'My Profile' },
      { path: '/notifications', icon: <FiBell />, label: 'Notifications' },
    ],
    admin: [
      { path: '/admin/dashboard', icon: <FiActivity />, label: 'Dashboard' },
      { path: '/admin/doctors', icon: <FiUserCheck />, label: 'Manage Doctors' },
      { path: '/admin/users', icon: <FiUsers />, label: 'Manage Users' },
      { path: '/admin/appointments', icon: <FiCalendar />, label: 'Appointments' },
      { path: '/admin/settings', icon: <FiSettings />, label: 'Settings' },
    ],
  };

  const items = menuItems[role] || menuItems.user;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-50 transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <Link to="/" className="text-xl font-bold text-primary-600">
              🏥 MedBook
            </Link>
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <FiX />
            </button>
          </div>

          {/* User info */}
          {user && (
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {user.name ? getInitials(user.name) : <FiUser />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{user.name}</div>
                  <div className="text-xs text-gray-500 capitalize">{user.role}</div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-1">
              {items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={onClose}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-medium'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      <span className="text-lg">{item.icon}</span>
                      <span className="text-sm">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <FiLogOut className="text-lg" />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;