"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const lab_controller_1 = require("../controllers/lab.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.get('/', lab_controller_1.getLabs); // Public or authenticated? Let's say authenticated
router.post('/', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN']), lab_controller_1.createLab);
router.put('/:id', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN']), lab_controller_1.updateLab);
router.delete('/:id', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN']), lab_controller_1.deleteLab);
exports.default = router;
