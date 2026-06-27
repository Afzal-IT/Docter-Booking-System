import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const Register = ({ isDoctor = false }) => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    specialization: '', qualification: '', experience: '', consultationFee: '', bio: '',
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const { registerUser, registerDoctor } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isDoctor) {
        const formData = new FormData();
        Object.keys(form).forEach((k) => { if (form[k]) formData.append(k, form[k]); });
        files.forEach((f) => formData.append('certificates', f));
        await registerDoctor(formData);
        toast.success('Registration submitted. Awaiting admin approval.');
        navigate('/login');
      } else {
        await registerUser(form);
        toast.success('Registration successful!');
        navigate('/');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8 animate-page-fade-in">
      <div className="card w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-6 text-center">
          Register as {isDoctor ? 'Doctor' : 'Patient'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name *</label>
              <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email *</label>
              <input type="email" required className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password *</label>
              <input type="password" required minLength={6} className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>

          {isDoctor && (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Specialization *</label>
                  <input required className="input-field" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Qualification *</label>
                  <input required className="input-field" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Experience (years) *</label>
                  <input type="number" required min={0} className="input-field" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Consultation Fee ($) *</label>
                  <input type="number" required min={0} className="input-field" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Bio</label>
                <textarea rows={3} className="input-field" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Certificates (PDF/Image, max 5)</label>
                <input type="file" multiple accept="image/*,.pdf" onChange={(e) => setFiles(Array.from(e.target.files))} className="input-field" />
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="text-center mt-4 text-sm">
          Already have an account? <Link to="/login" className="text-primary-600">Login</Link>
          {!isDoctor && <> | <Link to="/register/doctor" className="text-primary-600">Register as Doctor</Link></>}
        </p>
      </div>
    </div>
  );
};

export default Register;