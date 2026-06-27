import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FiUpload, FiFileText, FiTrash2, FiUser, FiX } from 'react-icons/fi';

const getInitials = (name = '') =>
  name.trim().split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

const InitialsAvatar = ({ name, size = 'lg' }) => {
  const sizeClass = size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-10 h-10 text-sm';
  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold flex-shrink-0`}
    >
      {name ? getInitials(name) : <FiUser />}
    </div>
  );
};

const DoctorProfile = () => {
  const { loadUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', phone: '', specialization: '', qualification: '',
    experience: '', consultationFee: '', bio: '',
  });
  const [certificates, setCertificates] = useState([]);
  const [newCertFile, setNewCertFile] = useState(null);
  const [certPreviewName, setCertPreviewName] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/doctors/profile/me');
      const doc = data.data;
      setForm({
        name: doc.userId?.name || '',
        phone: doc.userId?.phone || '',
        specialization: doc.specialization || '',
        qualification: doc.qualification || '',
        experience: doc.experience || '',
        consultationFee: doc.consultationFee || '',
        bio: doc.bio || '',
      });
      setCertificates(doc.certificates || []);
    } catch (err) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCertificateChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewCertFile(file);
      setCertPreviewName(file.name);
    }
  };

  const clearCertFile = () => {
    setNewCertFile(null);
    setCertPreviewName('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach((k) => {
        if (form[k] !== '') formData.append(k, form[k]);
      });
      if (newCertFile) formData.append('certificate', newCertFile);

      await api.put('/doctors/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Profile updated successfully');
      setNewCertFile(null);
      setCertPreviewName('');
      loadUser();
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded mb-6" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="card space-y-4">
            <div className="h-5 w-1/3 bg-gray-200 dark:bg-gray-700 rounded" />
            <div className="grid md:grid-cols-2 gap-4">
              <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded" />
              <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-page-fade-in">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identity Card - No avatar, just initials */}
        <div className="card">
          <div className="flex items-center gap-5">
            <InitialsAvatar name={form.name} size="lg" />
            <div>
              <h2 className="text-xl font-semibold">{form.name || 'Your Name'}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{form.specialization || 'Specialization'}</p>
              <p className="text-xs text-gray-400 mt-1">Profile photo is not used — update your details below</p>
            </div>
          </div>
        </div>

        {/* Personal Info */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input
                type="text"
                className="input-field"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input
                type="tel"
                className="input-field"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Professional Info */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Professional Information</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Specialization</label>
              <input
                type="text"
                className="input-field"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Qualification</label>
              <input
                type="text"
                className="input-field"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Experience (years)</label>
              <input
                type="number"
                min="0"
                max="60"
                className="input-field"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Consultation Fee ($)</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium mb-1">Bio</label>
            <textarea
              rows={4}
              className="input-field"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              maxLength={1000}
              placeholder="Tell patients about yourself..."
            />
            <div className="text-xs text-gray-500 mt-1 text-right">
              {form.bio.length}/1000
            </div>
          </div>
        </div>

        {/* Certificate Upload */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-1">Medical Certificates</h2>
          <p className="text-sm text-gray-500 mb-4">Upload your medical degree, license or any certification (PDF, JPG, PNG)</p>

          {/* Existing certificates */}
          {certificates.length > 0 && (
            <div className="mb-4 space-y-2">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Uploaded certificates:</p>
              {certificates.map((cert, idx) => {
                const fileName = cert.url?.split('/').pop() || `Certificate ${idx + 1}`;
                const isPdf = fileName.toLowerCase().endsWith('.pdf');
                return (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                    <FiFileText className={`text-xl flex-shrink-0 ${isPdf ? 'text-red-500' : 'text-blue-500'}`} />
                    <span className="text-sm flex-1 truncate">{fileName}</span>
                    <a
                      href={`${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}${cert.url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary-600 hover:underline"
                    >
                      View
                    </a>
                  </div>
                );
              })}
            </div>
          )}

          {/* Upload new certificate */}
          {certPreviewName ? (
            <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-700 rounded-lg">
              <FiFileText className="text-primary-600 text-xl flex-shrink-0" />
              <span className="text-sm flex-1 truncate text-primary-700 dark:text-primary-300">{certPreviewName}</span>
              <button type="button" onClick={clearCertFile} className="text-gray-400 hover:text-red-500 transition-colors">
                <FiX />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 cursor-pointer hover:border-primary-400 hover:bg-primary-50/50 dark:hover:bg-primary-900/10 transition-colors">
              <FiUpload className="text-3xl text-gray-400" />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Click to upload certificate</span>
              <span className="text-xs text-gray-400">PDF, JPG, PNG up to 5MB</span>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleCertificateChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={fetchProfile}
            className="btn-secondary"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default DoctorProfile;