import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { FiUsers, FiUserCheck, FiCalendar, FiDollarSign, FiSettings } from 'react-icons/fi';
import Loader from '../../components/common/Loader';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      <div className="grid md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: <FiUsers />, label: 'Total Users', value: stats?.totalUsers, color: 'blue' },
          { icon: <FiUserCheck />, label: 'Approved Doctors', value: stats?.approvedDoctors, color: 'green' },
          { icon: <FiCalendar />, label: 'Appointments', value: stats?.totalAppointments, color: 'purple' },
          { icon: <FiDollarSign />, label: 'Total Revenue', value: `$${stats?.revenue?.total || 0}`, color: 'yellow' },
        ].map((s, i) => (
          <div key={i} className="card">
            <div className={`text-${s.color}-500 text-3xl mb-2`}>{s.icon}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
            <div className="text-2xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link to="/admin/doctors" className="card hover:shadow-md border-2 border-yellow-200 dark:border-yellow-800">
          <FiUserCheck className="text-yellow-500 text-2xl mb-2" />
          <h3 className="font-semibold">Approve Doctors</h3>
          <p className="text-sm text-gray-500">
            {stats?.pendingDoctors || 0} pending approval
          </p>
        </Link>
        <Link to="/admin/users" className="card hover:shadow-md">
          <FiUsers className="text-blue-500 text-2xl mb-2" />
          <h3 className="font-semibold">Manage Users</h3>
          <p className="text-sm text-gray-500">{stats?.totalUsers || 0} registered users</p>
        </Link>
        <Link to="/admin/appointments" className="card hover:shadow-md">
          <FiCalendar className="text-purple-500 text-2xl mb-2" />
          <h3 className="font-semibold">All Appointments</h3>
          <p className="text-sm text-gray-500">View and manage bookings</p>
        </Link>
        <Link to="/admin/settings" className="card hover:shadow-md">
          <FiSettings className="text-gray-500 text-2xl mb-2" />
          <h3 className="font-semibold">Settings</h3>
          <p className="text-sm text-gray-500">Commission, branding, logo</p>
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Pending Approvals</h2>
          <div className="text-4xl font-bold text-yellow-500">{stats?.pendingDoctors || 0}</div>
          <p className="text-sm text-gray-500 mt-2">Doctors awaiting approval</p>
          {(stats?.pendingDoctors || 0) > 0 && (
            <Link to="/admin/doctors" className="btn-primary inline-block mt-4">
              Review & Approve Doctors
            </Link>
          )}
          {(stats?.pendingDoctors || 0) === 0 && (
            <Link to="/admin/doctors" className="text-sm text-primary-600 hover:underline mt-4 inline-block">
              View all doctors →
            </Link>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Commission Earned</h2>
          <div className="text-4xl font-bold text-green-500">${stats?.revenue?.commission || 0}</div>
          <p className="text-sm text-gray-500 mt-2">From completed appointments</p>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Appointments Today</h2>
          <div className="text-4xl font-bold text-blue-500">{stats?.appointmentsToday || 0}</div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Appointments This Week</h2>
          <div className="text-4xl font-bold text-purple-500">{stats?.appointmentsThisWeek || 0}</div>
        </div>
      </div>

      {stats?.monthlyAppointments?.length > 0 && (
        <div className="card mt-6">
          <h2 className="text-xl font-semibold mb-4">Monthly Appointments</h2>
          <div className="space-y-2">
            {stats.monthlyAppointments.map((m) => (
              <div key={m._id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                <span>{m._id}</span>
                <span className="font-semibold">{m.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;