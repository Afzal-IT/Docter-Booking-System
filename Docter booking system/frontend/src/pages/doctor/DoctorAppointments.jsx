import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import AppointmentList from '../../components/dashboard/AppointmentList';
import { FiPlus } from 'react-icons/fi';
import { format } from 'date-fns';

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [selectedApt, setSelectedApt] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    diagnosis: '',
    advice: '',
    medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
    followUpDate: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = filter ? `?status=${filter}` : '';
      const { data } = await api.get(`/appointments/doctor${params}`);
      setAppointments(data.data.appointments);
    } catch (err) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (apt) => {
    if (!window.confirm(`Mark appointment with ${apt.userId?.name} as completed?`)) return;
    try {
      await api.put(`/appointments/${apt._id}/complete`);
      toast.success('Appointment completed');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete');
    }
  };

  const handlePatientUnavailable = async (apt) => {
    const moveToNextSlot = window.confirm(
      'Patient unavailable. Move appointment to next available slot?\n\nClick OK to auto-reschedule, or Cancel to mark as doctor unavailable only.'
    );
    try {
      await api.put(`/appointments/${apt._id}/unavailable`, { moveToNextSlot });
      toast.success(moveToNextSlot ? 'Appointment moved to next slot' : 'Marked as doctor unavailable');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update appointment');
    }
  };

  const openPrescription = (apt) => {
    setSelectedApt(apt);
    setPrescriptionForm({
      diagnosis: '',
      advice: '',
      medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
      followUpDate: '',
    });
  };

  const addMedicine = () => {
    setPrescriptionForm({
      ...prescriptionForm,
      medicines: [...prescriptionForm.medicines, {
        name: '', dosage: '', frequency: '', duration: '', instructions: '',
      }],
    });
  };

  const removeMedicine = (idx) => {
    setPrescriptionForm({
      ...prescriptionForm,
      medicines: prescriptionForm.medicines.filter((_, i) => i !== idx),
    });
  };

  const updateMedicine = (idx, field, value) => {
    const medicines = [...prescriptionForm.medicines];
    medicines[idx][field] = value;
    setPrescriptionForm({ ...prescriptionForm, medicines });
  };

  const handleSavePrescription = async (e) => {
    e.preventDefault();
    if (prescriptionForm.medicines.length === 0) {
      toast.error('Add at least one medicine');
      return;
    }
    setSaving(true);
    try {
      await api.post('/prescriptions', {
        appointmentId: selectedApt._id,
        ...prescriptionForm,
      });
      toast.success('Prescription saved');
      setSelectedApt(null);
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save prescription');
    } finally {
      setSaving(false);
    }
  };

  const filterTabs = [
    { value: '', label: 'All' },
    { value: 'confirmed', label: 'Upcoming' },
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="text-3xl font-bold">My Appointments</h1>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`px-4 py-2 rounded-lg text-sm ${
              filter === tab.value
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Appointments list */}
      <AppointmentList
        appointments={appointments}
        loading={loading}
        emptyMessage="No appointments found"
        showActions
        actionLabel="View Details"
        onAction={(apt) => {
          if (apt.status === 'scheduled') {
            openPrescription(apt);
          }
        }}
      />

      {/* Quick actions for scheduled appointments */}
      {appointments.filter(a => ['scheduled', 'confirmed', 'pending'].includes(a.status)).length > 0 && (
        <div className="mt-6">
          <h3 className="font-semibold mb-3">Quick Actions</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {appointments
              .filter(a => ['scheduled', 'confirmed', 'pending'].includes(a.status))
              .slice(0, 4)
              .map((apt) => (
                <div key={apt._id} className="card flex justify-between items-center">
                  <div>
                    <div className="font-medium">{apt.userId?.name}</div>
                    <div className="text-sm text-gray-500">
                      {format(new Date(apt.date), 'MMM dd')} at {apt.startTime}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap justify-end">
                    <button
                      onClick={() => openPrescription(apt)}
                      className="btn-primary text-sm"
                    >
                      Prescription
                    </button>
                    <button
                      onClick={() => handlePatientUnavailable(apt)}
                      className="btn-secondary text-sm"
                    >
                      Unavailable
                    </button>
                    <button
                      onClick={() => handleComplete(apt)}
                      className="btn-secondary text-sm"
                    >
                      Complete
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Prescription Modal */}
      {selectedApt && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold">
                Prescription for {selectedApt.userId?.name}
              </h2>
              <button
                onClick={() => setSelectedApt(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePrescription} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Diagnosis *</label>
                <textarea
                  required
                  rows={2}
                  className="input-field"
                  value={prescriptionForm.diagnosis}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, diagnosis: e.target.value })}
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium">Medicines *</label>
                  <button
                    type="button"
                    onClick={addMedicine}
                    className="text-sm text-primary-600 flex items-center gap-1 hover:underline"
                  >
                    <FiPlus /> Add Medicine
                  </button>
                </div>
                <div className="space-y-3">
                  {prescriptionForm.medicines.map((med, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="grid md:grid-cols-2 gap-3">
                        <input
                          placeholder="Medicine name"
                          required
                          className="input-field"
                          value={med.name}
                          onChange={(e) => updateMedicine(idx, 'name', e.target.value)}
                        />
                        <input
                          placeholder="Dosage (e.g., 500mg)"
                          required
                          className="input-field"
                          value={med.dosage}
                          onChange={(e) => updateMedicine(idx, 'dosage', e.target.value)}
                        />
                        <input
                          placeholder="Frequency (e.g., 2x daily)"
                          required
                          className="input-field"
                          value={med.frequency}
                          onChange={(e) => updateMedicine(idx, 'frequency', e.target.value)}
                        />
                        <input
                          placeholder="Duration (e.g., 7 days)"
                          required
                          className="input-field"
                          value={med.duration}
                          onChange={(e) => updateMedicine(idx, 'duration', e.target.value)}
                        />
                      </div>
                      <input
                        placeholder="Special instructions"
                        className="input-field mt-2"
                        value={med.instructions}
                        onChange={(e) => updateMedicine(idx, 'instructions', e.target.value)}
                      />
                      {prescriptionForm.medicines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMedicine(idx)}
                          className="text-xs text-red-500 mt-2 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Advice</label>
                <textarea
                  rows={2}
                  className="input-field"
                  value={prescriptionForm.advice}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, advice: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Follow-up Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={prescriptionForm.followUpDate}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, followUpDate: e.target.value })}
                />
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save Prescription'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedApt(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAppointments;