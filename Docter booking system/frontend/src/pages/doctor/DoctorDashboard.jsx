import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { FiCalendar, FiDollarSign, FiStar, FiClock } from 'react-icons/fi';
import Loader from '../../components/common/Loader';

const DoctorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [earningsRes, aptRes] = await Promise.all([
        api.get('/doctors/earnings'),
        api.get('/appointments/doctor?limit=20'),
      ]);
      setStats(earningsRes.data.data);
      const upcoming = aptRes.data.data.appointments
        .filter((a) => ['scheduled', 'confirmed', 'pending'].includes(a.status))
        .slice(0, 5);
      setAppointments(upcoming);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id) => {
    try {
      await api.put(`/appointments/${id}/complete`);
      toast.success('Appointment completed');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Doctor Dashboard</h1>

      <div className="grid md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: <FiCalendar />, label: 'Total Appointments', value: stats?.totalAppointments || 0, color: 'blue' },
          { icon: <FiDollarSign />, label: 'Total Earnings', value: `$${stats?.totalEarnings || 0}`, color: 'green' },
          { icon: <FiStar />, label: 'Average Rating', value: stats?.averageRating?.toFixed(1) || '0', color: 'yellow' },
          { icon: <FiClock />, label: 'Total Ratings', value: stats?.totalRatings || 0, color: 'purple' },
        ].map((s, i) => (
          <div key={i} className="card">
            <div className={`text-${s.color}-500 text-3xl mb-2`}>{s.icon}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
            <div className="text-2xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <Link to="/doctor/appointments" className="card hover:shadow-md">
          <h3 className="font-semibold">View All Appointments</h3>
          <p className="text-sm text-gray-500">Manage your schedule</p>
        </Link>
        <Link to="/doctor/slots" className="card hover:shadow-md">
          <h3 className="font-semibold">Manage Slots</h3>
          <p className="text-sm text-gray-500">Set your availability</p>
        </Link>
        <Link to="/doctor/earnings" className="card hover:shadow-md">
          <h3 className="font-semibold">Earnings Report</h3>
          <p className="text-sm text-gray-500">View detailed earnings</p>
        </Link>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Upcoming Appointments</h2>
        {appointments.length === 0 ? (
          <p className="text-gray-500">No upcoming appointments</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((apt) => (
              <div key={apt._id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div>
                  <div className="font-medium">{apt.userId?.name}</div>
                  <div className="text-sm text-gray-500">
                    {new Date(apt.date).toLocaleDateString()} at {apt.startTime}
                  </div>
                </div>
                <button onClick={() => handleComplete(apt._id)} className="btn-primary text-sm">
                  Complete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;