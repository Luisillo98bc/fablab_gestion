"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const kardex_controller_1 = require("../controllers/kardex.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.get('/', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), kardex_controller_1.getKardexHistory);
router.post('/', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), kardex_controller_1.createTransaction);
exports.default = router;
