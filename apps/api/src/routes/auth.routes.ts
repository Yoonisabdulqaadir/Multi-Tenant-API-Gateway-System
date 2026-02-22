import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { registerSchema, loginSchema } from '@gatehub/shared';
import { z } from 'zod';

const router = Router();

// Public routes
router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

// Protected routes
router.get('/me', authenticate, authController.getMe);

// MFA routes
router.post('/mfa/setup', authenticate, authController.setupMFA);
router.post(
    '/mfa/verify',
    authenticate,
    validate(z.object({ token: z.string().length(6) })),
    authController.verifyMFA
);
router.post(
    '/mfa/disable',
    authenticate,
    validate(z.object({ token: z.string().length(6) })),
    authController.disableMFA
);

export default router;
