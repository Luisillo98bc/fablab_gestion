"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const serviceSheet_controller_1 = require("../controllers/serviceSheet.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticateToken);
// Create: Tech/Admin
router.post('/', (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), serviceSheet_controller_1.createServiceSheet);
// List: Tech/Admin (Maybe student sees their own? For now Admin/Tech)
router.get('/', (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), serviceSheet_controller_1.getServiceSheets);
// Detail
router.get('/:id', (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), serviceSheet_controller_1.getServiceSheetById);
exports.default = router;
