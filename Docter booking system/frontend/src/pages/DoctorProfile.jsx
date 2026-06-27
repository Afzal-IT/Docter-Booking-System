import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SlotPicker from '../components/doctor/SlotPicker';
import { calculateTotalFee } from '../utils/helpers';
import { FiStar, FiClock, FiAward } from 'react-icons/fi';
import Loader from '../components/common/Loader';
import { DoctorProfileSkeleton } from '../components/common/Skeleton';
import { FiUser } from 'react-icons/fi';

const getInitials = (name = '') =>
  name.trim().split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

const DoctorProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [settings, setSettings] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    fetchDoctor();
    fetchSettings();
  }, [id]);

  const fetchDoctor = async () => {
    try {
      const { data } = await api.get(`/doctors/${id}`);
      setDoctor(data.data);
    } catch (err) {
      toast.error('Doctor not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/settings/public');
      setSettings(data.data);
    } catch {}
  };

  const handleBook = async () => {
    if (!user) {
      toast.error('Please login to book');
      navigate('/login');
      return;
    }
    if (!selectedSlot) {
      toast.error('Please select a time slot');
      return;
    }
    setBooking(true);
    try {
      await api.post('/appointments', {
        doctorId: doctor._id,
        date: selectedSlot.date.toISOString(),
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        reason,
      });
      toast.success('Appointment booked successfully!');
      navigate('/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <DoctorProfileSkeleton />;
  if (!doctor) return <div className="text-center py-12">Doctor not found</div>;

  const commission = settings?.adminCommissionPercentage || 10;
  const feeBreakdown = calculateTotalFee(doctor.consultationFee, commission);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-page-fade-in">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-start space-x-4">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
                {doctor.userId?.name ? getInitials(doctor.userId.name) : <FiUser />}
              </div>
              <div>
                <h1 className="text-2xl font-bold">{doctor.userId?.name}</h1>
                <p className="text-primary-600 font-medium">{doctor.specialization}</p>
                <p className="text-gray-500">{doctor.qualification}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <span className="flex items-center text-yellow-500">
                    <FiStar className="fill-current mr-1" /> {doctor.averageRating.toFixed(1)}
                  </span>
                  <span className="flex items-center"><FiClock className="mr-1" /> {doctor.experience} years</span>
                  <span className="flex items-center"><FiAward className="mr-1" /> {doctor.totalAppointments} appointments</span>
                </div>
              </div>
            </div>
            {doctor.bio && <p className="mt-4 text-gray-600 dark:text-gray-400">{doctor.bio}</p>}
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Select Appointment Slot</h2>
            <SlotPicker doctorId={doctor._id} onSelect={setSelectedSlot} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="card sticky top-20">
            <h3 className="font-semibold mb-4">Booking Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Doctor Fee</span>
                <span>${doctor.consultationFee}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Platform Fee ({commission}%)</span>
                <span>${feeBreakdown.commission}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary-600">${feeBreakdown.total}</span>
              </div>
            </div>

            {selectedSlot && (
              <div className="mt-4 p-3 bg-primary-50 dark:bg-gray-700 rounded-lg text-sm">
                <div className="font-medium">Selected Slot:</div>
                <div>{selectedSlot.date.toLocaleDateString()} at {selectedSlot.startTime}</div>
              </div>
            )}

            <textarea
              placeholder="Reason for visit (optional)"
              className="input-field mt-4"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            <button onClick={handleBook} disabled={booking || !selectedSlot} className="btn-primary w-full mt-4">
              {booking ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;