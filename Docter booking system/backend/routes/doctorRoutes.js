import express from 'express';
import {
  getApprovedDoctors,
  getDoctorById,
  getDoctorProfile,
  updateDoctorProfile,
  updateAvailability,
  getAvailableSlots,
  getDoctorEarnings,
  getSpecializations,
} from '../controllers/doctorController.js';
import { protect, authorize, doctorApproved } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

// Public routes — specific paths before /:id
router.get('/', getApprovedDoctors);
router.get('/specializations', getSpecializations);
router.get('/slots/:doctorId/:date', getAvailableSlots);

// Doctor routes — must come before /:id
router.get('/profile/me', protect, authorize('doctor'), getDoctorProfile);
router.put('/profile', protect, authorize('doctor'), upload.single('certificate'), updateDoctorProfile);
router.put('/availability', protect, authorize('doctor'), updateAvailability);
router.get('/earnings', protect, authorize('doctor'), doctorApproved, getDoctorEarnings);

// Public doctor detail — keep last among GET routes
router.get('/:id', getDoctorById);

export default router;
