import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import AppointmentList from '../../components/dashboard/AppointmentList';
import { formatCurrency } from '../../utils/helpers';
import { FiCalendar, FiDollarSign, FiCheck, FiX } from 'react-icons/fi';

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [summary, setSummary] = useState({ total: 0, revenue: 0, commission: 0 });

  useEffect(() => {
    fetchAppointments();
  }, [filter, page]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (filter) params.append('status', filter);
      const { data } = await api.get(`/admin/appointments?${params}`);
      setAppointments(data.data.appointments);
      setPagination(data.data.pagination);

      // Calculate summary from current filtered set
      const total = data.data.pagination.total;
      const completed = data.data.appointments.filter(a => a.status === 'completed');
      const revenue = completed.reduce((sum, a) => sum + (a.consultationFee || 0), 0);
      const commission = completed.reduce((sum, a) => sum + (a.adminCommission || 0), 0);
      setSummary({ total, revenue, commission });
    } catch (err) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const filterTabs = [
    { value: '', label: 'All', icon: <FiCalendar /> },
    { value: 'scheduled', label: 'Scheduled', icon: <FiCalendar /> },
    { value: 'completed', label: 'Completed', icon: <FiCheck /> },
    { value: 'cancelled', label: 'Cancelled', icon: <FiX /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">All Appointments</h1>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <FiCalendar className="text-2xl text-blue-600" />
            </div>
            <div>
              <div className="text-sm text-gray-500">Total Appointments</div>
              <div className="text-2xl font-bold">{summary.total}</div>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <FiDollarSign className="text-2xl text-green-600" />
            </div>
            <div>
              <div className="text-sm text-gray-500">Total Revenue</div>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(summary.revenue)}
              </div>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <FiDollarSign className="text-2xl text-purple-600" />
            </div>
            <div>
              <div className="text-sm text-gray-500">Platform Commission</div>
              <div className="text-2xl font-bold text-purple-600">
                {formatCurrency(summary.commission)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => { setFilter(tab.value); setPage(1); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${
              filter === tab.value
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Appointments List */}
      <AppointmentList
        appointments={appointments}
        loading={loading}
        emptyMessage="No appointments found"
      />

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="btn-secondary disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm">
            Page {page} of {pagination.pages}
          </span>
          <button
            onClick={() => setPage(Math.min(pagination.pages, page + 1))}
            disabled={page === pagination.pages}
            className="btn-secondary disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ManageAppointments;