import { useState, useEffect } from 'react';
import api from '../services/api';
import DoctorCard from '../components/doctor/DoctorCard';
import { DoctorCardSkeleton } from '../components/common/Skeleton';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ specialization: '', search: '', sort: '' });
  const [specializations, setSpecializations] = useState([]);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    fetchDoctors();
    fetchSpecializations();
    fetchSettings();
  }, [filters]);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.specialization) params.append('specialization', filters.specialization);
      if (filters.search) params.append('search', filters.search);
      if (filters.sort) params.append('sort', filters.sort);
      const { data } = await api.get(`/doctors?${params}`);
      setDoctors(data.data.doctors);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecializations = async () => {
    try {
      const { data } = await api.get('/doctors/specializations');
      setSpecializations(data.data);
    } catch {}
  };

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/settings/public');
      setSettings(data.data);
    } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-page-fade-in">
      <h1 className="text-3xl font-bold mb-6">Find Your Doctor</h1>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid md:grid-cols-3 gap-4">
          <input
            placeholder="Search by name or specialization..."
            className="input-field"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <select className="input-field" value={filters.specialization} onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}>
            <option value="">All Specializations</option>
            {specializations.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input-field" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
            <option value="">Sort By</option>
            <option value="rating">Top Rated</option>
            <option value="fee_low">Fee: Low to High</option>
            <option value="fee_high">Fee: High to Low</option>
            <option value="experience">Most Experienced</option>
          </select>
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <DoctorCardSkeleton key={i} />)
        ) : doctors.length === 0 ? (
          <p className="col-span-full text-center text-gray-500 py-12">No doctors found</p>
        ) : (
          doctors.map((d) => <DoctorCard key={d._id} doctor={d} settings={settings} />)
        )}
      </div>
    </div>
  );
};

export default Doctors;