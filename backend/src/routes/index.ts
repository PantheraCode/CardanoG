import { Router } from 'express';
import authRoutes from './auth.routes';
import paymentRoutes from './payment.routes';
import escrowRoutes from './escrow.routes';
import payrollRoutes from './payroll.routes';
import treasuryRoutes from './treasury.routes';
import webhookRoutes from './webhook.routes';
import auditRoutes from './audit.routes';

const router = Router();

// Mount route modules
router.use('/auth', authRoutes);
router.use('/payments', paymentRoutes);
router.use('/escrow', escrowRoutes);
router.use('/payroll', payrollRoutes);
router.use('/treasury', treasuryRoutes);
router.use('/webhooks', webhookRoutes);
router.use('/audit', auditRoutes);

export default router;
