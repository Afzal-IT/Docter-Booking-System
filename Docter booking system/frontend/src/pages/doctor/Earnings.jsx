import { useState, useEffect } from 'react';
import api from '../../services/api';
import StatCard from '../../components/dashboard/StatCard';
import { FiDollarSign, FiCalendar, FiStar, FiTrendingUp } from 'react-icons/fi';
import Loader from '../../components/common/Loader';
import { formatCurrency } from '../../utils/helpers';

const Earnings = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEarnings();
  }, []);

  const fetchEarnings = async () => {
    try {
      const { data } = await api.get('/doctors/earnings');
      setStats(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  const monthlyData = stats?.monthlyEarnings || {};
  const monthlyEntries = Object.entries(monthlyData).reverse();

  const maxMonthly = Math.max(...Object.values(monthlyData), 1);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Earnings & Statistics</h1>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<FiDollarSign />}
          label="Total Earnings"
          value={formatCurrency(stats?.totalEarnings)}
          color="green"
        />
        <StatCard
          icon={<FiCalendar />}
          label="Completed Appointments"
          value={stats?.totalAppointments || 0}
          color="blue"
        />
        <StatCard
          icon={<FiStar />}
          label="Average Rating"
          value={stats?.averageRating?.toFixed(1) || '0.0'}
          color="yellow"
        />
        <StatCard
          icon={<FiTrendingUp />}
          label="Total Ratings"
          value={stats?.totalRatings || 0}
          color="purple"
        />
      </div>

      {/* Average per appointment */}
      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Performance Metrics</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-sm text-gray-500">Average per Appointment</div>
            <div className="text-2xl font-bold text-primary-600">
              {formatCurrency(
                stats?.totalAppointments
                  ? stats.totalEarnings / stats.totalAppointments
                  : 0
              )}
            </div>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-sm text-gray-500">Completion Rate</div>
            <div className="text-2xl font-bold text-green-600">
              {stats?.totalAppointments > 0 ? '100' : '0'}%
            </div>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-sm text-gray-500">Patient Satisfaction</div>
            <div className="text-2xl font-bold text-yellow-600">
              {stats?.averageRating?.toFixed(1) || '0.0'} / 5.0
            </div>
          </div>
        </div>
      </div>

      {/* Monthly breakdown */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Monthly Earnings</h2>
        {monthlyEntries.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No earnings data yet</p>
        ) : (
          <div className="space-y-3">
            {monthlyEntries.map(([month, amount]) => (
              <div key={month}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">{month}</span>
                  <span className="text-sm font-bold text-green-600">
                    {formatCurrency(amount)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${(amount / maxMonthly) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Earnings;