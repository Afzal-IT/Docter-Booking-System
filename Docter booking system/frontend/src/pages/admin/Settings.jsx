import { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';

const Settings = () => {
  const [form, setForm] = useState({
    adminCommissionPercentage: 10,
    appName: '',
    primaryColor: '#3b82f6',
    contactEmail: '',
    contactPhone: '',
    address: '',
  });
  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/admin/settings');
      setForm(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.keys(form).forEach((k) => formData.append(k, form[k]));
      if (logo) formData.append('logo', logo);
      await api.put('/admin/settings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Settings updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">System Settings</h1>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Admin Commission (%)</label>
          <input type="number" min={0} max={100} className="input-field"
            value={form.adminCommissionPercentage}
            onChange={(e) => setForm({ ...form, adminCommissionPercentage: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">App Name</label>
          <input className="input-field" value={form.appName}
            onChange={(e) => setForm({ ...form, appName: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Primary Color</label>
          <input type="color" className="input-field h-12" value={form.primaryColor}
            onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Contact Email</label>
          <input type="email" className="input-field" value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Contact Phone</label>
          <input className="input-field" value={form.contactPhone}
            onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Address</label>
          <textarea rows={3} className="input-field" value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Logo</label>
          <input type="file" accept="image/*" onChange={(e) => setLogo(e.target.files[0])} className="input-field" />
        </div>
        <button type="submit" className="btn-primary">Save Settings</button>
      </form>
    </div>
  );
};

export default Settings;