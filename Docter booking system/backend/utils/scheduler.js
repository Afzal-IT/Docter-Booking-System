import cron from 'node-cron';
import Appointment from '../models/Appointment.js';
import Notification from '../models/Notification.js';
import { ACTIVE_APPOINTMENT_STATUSES } from './appointmentHelpers.js';

const createNotification = async (userId, title, message, type, referenceId) => {
  await Notification.create({ userId, title, message, type, referenceId, referenceModel: 'Appointment' });
};

const sendAppointmentReminders = async () => {
  const now = new Date();
  const activeStatusFilter = { status: { $in: ACTIVE_APPOINTMENT_STATUSES } };

  const oneDayLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const oneDayAppointments = await Appointment.find({
    ...activeStatusFilter,
    'notifications.oneDayBefore': false,
  }).populate('userId doctorId');

  for (const apt of oneDayAppointments) {
    const aptDateTime = new Date(`${apt.date.toISOString().split('T')[0]}T${apt.startTime}:00`);
    const diff = aptDateTime - oneDayLater;
    if (Math.abs(diff) < 60 * 60 * 1000) {
      await createNotification(
        apt.userId._id,
        'Appointment Reminder',
        `Your appointment is tomorrow at ${apt.startTime}`,
        'reminder',
        apt._id
      );
      apt.notifications.oneDayBefore = true;
      await apt.save();
    }
  }

  const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
  const oneHourAppointments = await Appointment.find({
    ...activeStatusFilter,
    'notifications.oneHourBefore': false,
  }).populate('userId');

  for (const apt of oneHourAppointments) {
    const aptDateTime = new Date(`${apt.date.toISOString().split('T')[0]}T${apt.startTime}:00`);
    const diff = aptDateTime - oneHourLater;
    if (Math.abs(diff) < 15 * 60 * 1000) {
      await createNotification(
        apt.userId._id,
        'Appointment Reminder',
        `Your appointment is in 1 hour at ${apt.startTime}`,
        'reminder',
        apt._id
      );
      apt.notifications.oneHourBefore = true;
      await apt.save();
    }
  }

  const fifteenMinLater = new Date(now.getTime() + 15 * 60 * 1000);
  const fifteenMinAppointments = await Appointment.find({
    ...activeStatusFilter,
    'notifications.fifteenMinBefore': false,
  }).populate('userId');

  for (const apt of fifteenMinAppointments) {
    const aptDateTime = new Date(`${apt.date.toISOString().split('T')[0]}T${apt.startTime}:00`);
    const diff = aptDateTime - fifteenMinLater;
    if (Math.abs(diff) < 5 * 60 * 1000) {
      await createNotification(
        apt.userId._id,
        'Appointment Reminder',
        `Your appointment is in 15 minutes at ${apt.startTime}`,
        'reminder',
        apt._id
      );
      apt.notifications.fifteenMinBefore = true;
      await apt.save();
    }
  }
};

export const startScheduler = () => {
  cron.schedule('*/5 * * * *', sendAppointmentReminders);
  console.log('📅 Notification scheduler started');
};
