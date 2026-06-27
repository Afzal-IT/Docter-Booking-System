import { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [pending, setPending] = useState([]);
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, [tab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (tab === 'pending') {
        const { data } = await api.get('/admin/doctors/pending');
        setPending(data.data);
      } else {
        const { data } = await api.get(`/admin/doctors?status=${tab}`);
        setDoctors(data.data.doctors);
      }
    } catch (err) {
      toast.error('Failed to load');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/admin/doctors/${id}/approve`);
      toast.success('Doctor approved');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message);
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Rejection reason:');
    if (reason === null) return;
    try {
      await api.put(`/admin/doctors/${id}/reject`, { reason });
      toast.success('Doctor rejected');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this doctor and their account?')) return;
    try {
      await api.delete(`/admin/doctors/${id}`);
      toast.success('Doctor deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Manage Doctors</h1>

      <div className="flex gap-2 mb-6">
        {['pending', 'approved', 'rejected'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg capitalize ${tab === t ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800'}`}>
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : tab === 'pending' ? (
        <div className="space-y-4">
          {pending.length === 0 ? (
            <div className="card text-center py-12">No pending doctors</div>
          ) : pending.map((d) => (
            <div key={d._id} className="card">
              <div className="flex justify-between items-start flex-wrap gap-4">
                <div>
                  <h3 className="font-semibold text-lg">{d.userId?.name}</h3>
                  <p className="text-primary-600">{d.specialization}</p>
                  <p className="text-sm text-gray-500">{d.qualification} • {d.experience} years</p>
                  <p className="text-sm mt-1">Fee: ${d.consultationFee}</p>
                  {d.certificates?.length > 0 && (
                    <div className="mt-2 flex gap-2">
                      {d.certificates.map((c, i) => (
                        <a
                          key={i}
                          href={`${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${c.url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-primary-600 underline"
                        >
                          Certificate {i + 1}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleApprove(d._id)} className="btn-primary">Approve</button>
                  <button onClick={() => handleReject(d._id)} className="btn-secondary text-red-500">Reject</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {doctors.length === 0 ? (
            <div className="card text-center py-12">No doctors found</div>
          ) : doctors.map((d) => (
            <div key={d._id} className="card">
              <div className="flex justify-between items-center flex-wrap gap-3">
                <div>
                  <h3 className="font-semibold">{d.userId?.name}</h3>
                  <p className="text-sm text-gray-500">{d.specialization} • {d.status}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs ${d.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {d.status}
                  </span>
                  <button onClick={() => handleDelete(d._id)} className="text-xs text-red-600 hover:underline">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageDoctors;