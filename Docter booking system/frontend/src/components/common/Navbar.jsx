import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useAppSettings } from '../../context/AppSettingsContext';
import { FiSun, FiMoon, FiBell, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { useState } from 'react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { settings, getLogoUrl } = useAppSettings();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `px-1 py-2 text-sm font-medium transition-colors duration-200 border-b-2 ${
      isActive
        ? 'border-primary-600 text-primary-600 dark:text-primary-400 dark:border-primary-400'
        : 'border-transparent text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
      isActive
        ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
    }`;

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center flex-1">
            <Link to="/" className="text-xl font-bold text-primary-600 flex items-center gap-1.5 flex-shrink-0">
              {getLogoUrl() ? (
                <img src={getLogoUrl()} alt={settings.appName} className="h-8 w-auto object-contain" />
              ) : (
                <span>🏥 {settings.appName || 'MedBook'}</span>
              )}
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex ml-10 space-x-6 items-center">
              <NavLink to="/" className={navLinkClass}>Home</NavLink>
              {/* Only patients (users) can browse doctors */}
              {(!user || user.role === 'user') && (
                <NavLink to="/doctors" className={navLinkClass}>Find Doctors</NavLink>
              )}
              
              {user?.role === 'user' && (
                <>
                  <NavLink to="/appointments" className={navLinkClass}>My Appointments</NavLink>
                  <NavLink to="/prescriptions" className={navLinkClass}>Prescriptions</NavLink>
                  <NavLink to="/profile" className={navLinkClass}>Profile</NavLink>
                </>
              )}
              
              {user?.role === 'doctor' && (
                <>
                  <NavLink to="/doctor/dashboard" className={navLinkClass}>Dashboard</NavLink>
                  <NavLink to="/doctor/slots" className={navLinkClass}>Manage Slots</NavLink>
                  <NavLink to="/doctor/appointments" className={navLinkClass}>Appointments</NavLink>
                  <NavLink to="/doctor/earnings" className={navLinkClass}>Earnings</NavLink>
                  <NavLink to="/doctor/profile" className={navLinkClass}>Profile</NavLink>
                </>
              )}
              
              {user?.role === 'admin' && (
                <>
                  <NavLink to="/admin/dashboard" className={navLinkClass}>Dashboard</NavLink>
                  <NavLink to="/admin/doctors" className={navLinkClass}>Approve Doctors</NavLink>
                  <NavLink to="/admin/users" className={navLinkClass}>Users</NavLink>
                  <NavLink to="/admin/appointments" className={navLinkClass}>Appointments</NavLink>
                  <NavLink to="/admin/settings" className={navLinkClass}>Settings</NavLink>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300">
              {theme === 'light' ? <FiMoon size={20} /> : <FiSun size={20} />}
            </button>

            {user ? (
              <>
                <NavLink to="/notifications" className={({ isActive }) => 
                  `p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 relative transition-colors ${
                    isActive ? 'text-primary-600 dark:text-primary-400' : 'text-gray-600 dark:text-gray-300'
                  }`
                }>
                  <FiBell size={20} />
                </NavLink>
                <div className="hidden md:flex items-center space-x-3">
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</div>
                    <div className="text-xs text-gray-500 capitalize">{user.role}</div>
                  </div>
                  <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-red-500 transition-colors" title="Logout">
                    <FiLogOut size={20} />
                  </button>
                </div>
              </>
            ) : (
              <div className="hidden md:flex space-x-2">
                <Link to="/login" className="btn-secondary">Login</Link>
                <Link to="/register" className="btn-primary">Register</Link>
              </div>
            )}

            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
              {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 pt-2 pb-4 space-y-1 shadow-inner animate-page-fade-in">
          <NavLink to="/" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Home</NavLink>
          {/* Only patients (users) can browse doctors */}
          {(!user || user.role === 'user') && (
            <NavLink to="/doctors" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Find Doctors</NavLink>
          )}
          
          {user?.role === 'user' && (
            <>
              <NavLink to="/appointments" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>My Appointments</NavLink>
              <NavLink to="/prescriptions" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Prescriptions</NavLink>
              <NavLink to="/profile" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Profile</NavLink>
            </>
          )}

          {user?.role === 'doctor' && (
            <>
              <NavLink to="/doctor/dashboard" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Dashboard</NavLink>
              <NavLink to="/doctor/slots" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Manage Slots</NavLink>
              <NavLink to="/doctor/appointments" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Appointments</NavLink>
              <NavLink to="/doctor/earnings" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Earnings</NavLink>
              <NavLink to="/doctor/profile" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Profile</NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin/dashboard" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Dashboard</NavLink>
              <NavLink to="/admin/doctors" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Approve Doctors</NavLink>
              <NavLink to="/admin/users" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Users</NavLink>
              <NavLink to="/admin/appointments" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Appointments</NavLink>
              <NavLink to="/admin/settings" className={mobileNavLinkClass} onClick={() => setMobileOpen(false)}>Settings</NavLink>
            </>
          )}

          {user ? (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 mt-4">
              <div className="flex items-center px-3 py-2 mb-2">
                <div className="flex-1">
                  <div className="text-base font-semibold text-gray-800 dark:text-white">{user.name}</div>
                  <div className="text-sm font-medium text-gray-500 capitalize">{user.role}</div>
                </div>
              </div>
              <button onClick={handleLogout} className="flex w-full items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                <FiLogOut /> Logout
              </button>
            </div>
          ) : (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 mt-4 flex flex-col gap-2">
              <Link to="/login" className="btn-secondary text-center w-full" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/register" className="btn-primary text-center w-full" onClick={() => setMobileOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;