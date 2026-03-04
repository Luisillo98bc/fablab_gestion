"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const cycle_controller_1 = require("../controllers/cycle.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticateToken);
router.get('/', cycle_controller_1.getAllCycles);
router.get('/active', cycle_controller_1.getActiveCycle);
// Admin only operations
router.post('/', (0, auth_middleware_1.authorizeRole)(['ADMIN']), cycle_controller_1.createCycle);
router.put('/:id', (0, auth_middleware_1.authorizeRole)(['ADMIN']), cycle_controller_1.updateCycle);
router.delete('/:id', (0, auth_middleware_1.authorizeRole)(['ADMIN']), cycle_controller_1.deleteCycle);
exports.default = router;
