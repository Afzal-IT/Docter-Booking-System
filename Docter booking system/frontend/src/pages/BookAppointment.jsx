import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SlotPicker from '../components/doctor/SlotPicker';
import { calculateTotalFee } from '../utils/helpers';
import { FiStar, FiClock, FiAward, FiCheckCircle } from 'react-icons/fi';
import Loader from '../components/common/Loader';
import { BookAppointmentSkeleton } from '../components/common/Skeleton';
import { FiUser } from 'react-icons/fi';

const getInitials = (name = '') =>
  name.trim().split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

const BookAppointment = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [settings, setSettings] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [doctorRes, settingsRes] = await Promise.all([
        api.get(`/doctors/${id}`),
        api.get('/settings/public'),
      ]);
      setDoctor(doctorRes.data.data);
      setSettings(settingsRes.data.data);
    } catch (err) {
      toast.error('Failed to load doctor details');
      navigate('/doctors');
    } finally {
      setLoading(false);
    }
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setStep(2);
  };

  const handleBook = async () => {
    if (!user) {
      toast.error('Please login to book an appointment');
      navigate('/login', { state: { from: `/book/${id}` } });
      return;
    }
    if (!selectedSlot) {
      toast.error('Please select a time slot');
      return;
    }
    if (!reason.trim()) {
      toast.error('Please provide a reason for your visit');
      return;
    }

    setBooking(true);
    try {
      await api.post('/appointments', {
        doctorId: doctor._id,
        date: selectedSlot.date.toISOString(),
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        reason: reason.trim(),
      });
      toast.success('Appointment booked successfully!');
      navigate('/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <BookAppointmentSkeleton />;
  if (!doctor) return <div className="text-center py-12">Doctor not found</div>;

  const commission = settings?.adminCommissionPercentage || 10;
  const feeBreakdown = calculateTotalFee(doctor.consultationFee, commission);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-page-fade-in">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                step >= s
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
              }`}>
                {step > s ? <FiCheckCircle /> : s}
              </div>
              {s < 3 && (
                <div className={`w-16 h-1 mx-2 ${
                  step > s ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'
                }`} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-center gap-16 mt-2 text-sm text-gray-600 dark:text-gray-400">
          <span>Select Slot</span>
          <span>Details</span>
          <span>Confirm</span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left: Doctor Info & Slot Picker */}
        <div className="md:col-span-2 space-y-6">
          {/* Doctor Info */}
          <div className="card">
            <div className="flex items-start gap-4">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                {doctor.userId?.name ? getInitials(doctor.userId.name) : <FiUser />}
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold">{doctor.userId?.name}</h1>
                <p className="text-primary-600 font-medium">{doctor.specialization}</p>
                <p className="text-gray-500 text-sm">{doctor.qualification}</p>
                <div className="flex items-center gap-4 mt-2 text-sm">
                  <span className="flex items-center text-yellow-500">
                    <FiStar className="fill-current mr-1" />
                    {doctor.averageRating.toFixed(1)} ({doctor.totalRatings})
                  </span>
                  <span className="flex items-center text-gray-600 dark:text-gray-400">
                    <FiClock className="mr-1" />
                    {doctor.experience} yrs exp
                  </span>
                  <span className="flex items-center text-gray-600 dark:text-gray-400">
                    <FiAward className="mr-1" />
                    {doctor.totalAppointments} patients
                  </span>
                </div>
              </div>
            </div>
            {doctor.bio && (
              <p className="mt-4 text-gray-600 dark:text-gray-400 text-sm">
                {doctor.bio}
              </p>
            )}
          </div>

          {/* Slot Picker */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Select Appointment Slot</h2>
            <SlotPicker doctorId={doctor._id} onSelect={handleSlotSelect} />
          </div>
        </div>

        {/* Right: Booking Summary */}
        <div>
          <div className="card sticky top-20">
            <h3 className="text-lg font-semibold mb-4">Booking Summary</h3>

            {selectedSlot ? (
              <>
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Date</span>
                    <span className="font-medium">
                      {selectedSlot.date.toLocaleDateString('en-US', {
                        weekday: 'long', month: 'long', day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Time</span>
                    <span className="font-medium">
                      {selectedSlot.startTime} - {selectedSlot.endTime}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Doctor</span>
                    <span className="font-medium">{doctor.userId?.name}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Doctor Fee</span>
                    <span>${doctor.consultationFee}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Platform Fee ({commission}%)</span>
                    <span>${feeBreakdown.commission}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total</span>
                    <span className="text-primary-600">${feeBreakdown.total}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium mb-1">
                    Reason for visit *
                  </label>
                  <textarea
                    placeholder="Describe your symptoms or reason for visit..."
                    className="input-field"
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    maxLength={500}
                  />
                  <div className="text-xs text-gray-500 mt-1 text-right">
                    {reason.length}/500
                  </div>
                </div>

                <button
                  onClick={handleBook}
                  disabled={booking || !reason.trim()}
                  className="btn-primary w-full mt-4"
                >
                  {booking ? 'Booking...' : 'Confirm Booking'}
                </button>

                <button
                  onClick={() => { setSelectedSlot(null); setStep(1); }}
                  className="w-full mt-2 text-sm text-gray-500 hover:text-primary-600"
                >
                  Change slot
                </button>
              </>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FiClock className="text-4xl mx-auto mb-2 opacity-50" />
                <p className="text-sm">Please select a time slot to continue</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;