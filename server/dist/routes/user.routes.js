"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticateToken);
// Admin only routes
router.get('/', (0, auth_middleware_1.authorizeRole)(['ADMIN']), user_controller_1.getUsers);
router.post('/', (0, auth_middleware_1.authorizeRole)(['ADMIN']), user_controller_1.createUser);
router.delete('/:id', (0, auth_middleware_1.authorizeRole)(['ADMIN']), user_controller_1.deleteUser);
// Self or Admin routes (Controller must check ownership if not Admin)
// Allow all roles to access, logic inside controller will refine
router.get('/:id', user_controller_1.getUserById);
router.patch('/:id', user_controller_1.updateUser);
exports.default = router;
