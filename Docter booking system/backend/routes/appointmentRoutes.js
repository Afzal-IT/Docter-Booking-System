import express from 'express';
import {
  bookAppointment,
  getUserAppointments,
  getDoctorAppointments,
  cancelAppointment,
  rescheduleAppointment,
  completeAppointment,
  markPatientUnavailable,
  updatePaymentStatus,
} from '../controllers/appointmentController.js';
import { protect, authorize, doctorApproved } from '../middlewares/authMiddleware.js';
import { bookAppointmentValidator } from '../validators/appointmentValidator.js';
import { validate } from '../middlewares/validateMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('user'), bookAppointmentValidator, validate, bookAppointment);
router.get('/user', protect, authorize('user'), getUserAppointments);
router.get('/doctor', protect, authorize('doctor'), doctorApproved, getDoctorAppointments);
router.put('/:id/cancel', protect, cancelAppointment);
router.put('/:id/reschedule', protect, rescheduleAppointment);
router.put('/:id/unavailable', protect, authorize('doctor'), doctorApproved, markPatientUnavailable);
router.put('/:id/payment', protect, updatePaymentStatus);
router.put('/:id/complete', protect, authorize('doctor'), doctorApproved, completeAppointment);

export default router;
