import express from 'express';
import { addPrescription, getUserPrescriptions, getDoctorPrescriptions } from '../controllers/prescriptionController.js';
import { protect, authorize, doctorApproved } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';
import { addPrescriptionValidator } from '../validators/appointmentValidator.js';
import { validate } from '../middlewares/validateMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('doctor'), doctorApproved, upload.array('attachments', 3), addPrescriptionValidator, validate, addPrescription);
router.get('/user', protect, authorize('user'), getUserPrescriptions);
router.get('/doctor', protect, authorize('doctor'), getDoctorPrescriptions);

export default router;