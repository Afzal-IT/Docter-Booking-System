import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { format } from 'date-fns';
import { canCancelAppointment } from '../utils/helpers';
import { STATUS_COLORS } from '../utils/constants';
import SlotPicker from '../components/doctor/SlotPicker';
import Loader from '../components/common/Loader';
import { AppointmentsSkeleton } from '../components/common/Skeleton';

const ACTIVE_STATUSES = ['scheduled', 'confirmed', 'pending'];

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [rescheduling, setRescheduling] = useState(false);

  useEffect(() => { fetchAppointments(); }, [filter]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = filter ? `?status=${filter}` : '';
      const { data } = await api.get(`/appointments/user${params}`);
      setAppointments(data.data.appointments);
    } catch (err) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.put(`/appointments/${id}/cancel`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const handlePayment = async (id) => {
    try {
      await api.put(`/appointments/${id}/payment`, { paymentStatus: 'completed' });
      toast.success('Payment marked as completed');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update payment');
    }
  };

  const handleReschedule = async () => {
    if (!selectedSlot || !rescheduleTarget) return;
    setRescheduling(true);
    try {
      await api.put(`/appointments/${rescheduleTarget._id}/reschedule`, {
        newDate: selectedSlot.date.toISOString(),
        newStartTime: selectedSlot.startTime,
        newEndTime: selectedSlot.endTime,
      });
      toast.success('Appointment rescheduled');
      setRescheduleTarget(null);
      setSelectedSlot(null);
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reschedule');
    } finally {
      setRescheduling(false);
    }
  };

  const canModify = (apt) =>
    ACTIVE_STATUSES.includes(apt.status) &&
    canCancelAppointment(apt.date, apt.startTime);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-page-fade-in">
      <h1 className="text-3xl font-bold mb-6">My Appointments</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'confirmed', 'scheduled', 'completed', 'cancelled'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-lg ${filter === s ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <AppointmentsSkeleton />
      ) : appointments.length === 0 ? (
        <div className="card text-center py-12">No appointments found</div>
      ) : (
        <div className="space-y-4">
          {appointments.map((apt) => (
            <div key={apt._id} className="card">
              <div className="flex justify-between items-start flex-wrap gap-4">
                <div>
                  <h3 className="font-semibold text-lg">{apt.doctorId?.userId?.name}</h3>
                  <p className="text-primary-600">{apt.doctorId?.specialization}</p>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    📅 {format(new Date(apt.date), 'PPP')} at {apt.startTime} - {apt.endTime}
                  </p>
                  {apt.reason && <p className="text-sm text-gray-500 mt-1">Reason: {apt.reason}</p>}
                  <p className="text-xs text-gray-500 mt-1 capitalize">
                    Payment: {apt.paymentStatus || 'pending'}
                    {apt.paymentStatus === 'pending' && ACTIVE_STATUSES.includes(apt.status) && (
                      <button onClick={() => handlePayment(apt._id)} className="ml-2 text-primary-600 hover:underline">
                        Mark Paid
                      </button>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[apt.status] || 'bg-gray-100 text-gray-700'}`}>
                    {apt.status}
                  </span>
                  <div className="mt-2 font-bold text-primary-600">
                    ${Number(apt.totalFee || apt.consultationFee || 0).toFixed(2)}
                  </div>
                  {canModify(apt) && (
                    <div className="flex gap-3 mt-2 justify-end">
                      <button onClick={() => { setRescheduleTarget(apt); setSelectedSlot(null); }} className="text-sm text-primary-600 hover:underline">
                        Reschedule
                      </button>
                      <button onClick={() => handleCancel(apt._id)} className="text-sm text-red-500 hover:underline">
                        Cancel
                      </button>
                    </div>
                  )}
                  {ACTIVE_STATUSES.includes(apt.status) && !canModify(apt) && (
                    <p className="text-xs text-amber-600 mt-2">Cannot cancel/reschedule within 24 hours</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {rescheduleTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-lg w-full p-6">
            <h2 className="text-xl font-semibold mb-4">Reschedule Appointment</h2>
            <SlotPicker
              doctorId={rescheduleTarget.doctorId?._id || rescheduleTarget.doctorId}
              onSelect={setSelectedSlot}
            />
            {selectedSlot && (
              <p className="text-sm mt-3 text-gray-600">
                New slot: {selectedSlot.date.toLocaleDateString()} at {selectedSlot.startTime}
              </p>
            )}
            <div className="flex gap-3 mt-6">
              <button onClick={handleReschedule} disabled={!selectedSlot || rescheduling} className="btn-primary">
                {rescheduling ? 'Rescheduling...' : 'Confirm Reschedule'}
              </button>
              <button onClick={() => { setRescheduleTarget(null); setSelectedSlot(null); }} className="btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
