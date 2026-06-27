import express from 'express';
import {
  getDashboardStats,
  approveDoctor,
  rejectDoctor,
  getPendingDoctors,
  getAllDoctors,
  getAllUsers,
  getAllAppointments,
  blockUser,
  deleteUser,
  deleteDoctor,
  getSettings,
  updateSettings,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/doctors/pending', getPendingDoctors);
router.get('/doctors', getAllDoctors);
router.put('/doctors/:id/approve', approveDoctor);
router.put('/doctors/:id/reject', rejectDoctor);

router.get('/users', getAllUsers);
router.put('/users/:id/block', blockUser);
router.delete('/users/:id', deleteUser);
router.delete('/doctors/:id', deleteDoctor);

router.get('/appointments', getAllAppointments);

router.get('/settings', getSettings);
router.put('/settings', upload.single('logo'), updateSettings);

export default router;