export const ACTIVE_APPOINTMENT_STATUSES = ['scheduled', 'confirmed', 'pending'];

export const getAppointmentDateTime = (appointment) => {
  const dateStr = new Date(appointment.date).toISOString().split('T')[0];
  return new Date(`${dateStr}T${appointment.startTime}:00`);
};

export const hoursUntilAppointment = (appointment) => {
  const aptDateTime = getAppointmentDateTime(appointment);
  return (aptDateTime - new Date()) / (1000 * 60 * 60);
};

export const canModifyAppointment = (appointment, userRole) => {
  if (userRole === 'admin') return true;
  return hoursUntilAppointment(appointment) >= 24;
};

export const normalizeAppointmentDate = (dateInput) => {
  const d = new Date(dateInput);
  d.setHours(0, 0, 0, 0);
  return d;
};
