import { Router } from 'express';
import * as gatewayController from '../controllers/gateway.controller';

const router = Router();

// Gateway proxy route - matches all methods and paths
// Format: /gateway/:tenantSlug/:routeKey/*
router.all('/:tenantSlug/:routeKey/*', gatewayController.proxyRequest);
router.all('/:tenantSlug/:routeKey', gatewayController.proxyRequest);

export default router;
