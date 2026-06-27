import express from 'express';
import { registerUser, registerDoctor, loginUser, logoutUser, getMe } from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';
import { registerUserValidator, registerDoctorValidator, loginValidator } from '../validators/authValidator.js';

const router = express.Router();

router.post('/register/user', registerUserValidator, validate, registerUser);
router.post('/register/doctor', upload.array('certificates', 5), registerDoctorValidator, validate, registerDoctor);
router.post('/login', loginValidator, validate, loginUser);
router.post('/logout', logoutUser);
router.get('/me', protect, getMe);

export default router;