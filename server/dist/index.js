"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const dotenv_1 = __importDefault(require("dotenv"));
const client_1 = require("@prisma/client");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const lab_routes_1 = __importDefault(require("./routes/lab.routes"));
const resource_routes_1 = __importDefault(require("./routes/resource.routes"));
const reservation_routes_1 = __importDefault(require("./routes/reservation.routes"));
const affidavit_routes_1 = __importDefault(require("./routes/affidavit.routes"));
const serviceSheet_routes_1 = __importDefault(require("./routes/serviceSheet.routes"));
const cycle_routes_1 = __importDefault(require("./routes/cycle.routes"));
const stats_routes_1 = __importDefault(require("./routes/stats.routes"));
const report_routes_1 = __importDefault(require("./routes/report.routes"));
const kardex_routes_1 = __importDefault(require("./routes/kardex.routes"));
const notification_routes_1 = __importDefault(require("./routes/notification.routes"));
const errorHandler_1 = require("./middlewares/errorHandler");
dotenv_1.default.config();
const app = (0, express_1.default)();
exports.app = app;
const prisma = new client_1.PrismaClient();
exports.prisma = prisma;
const PORT = process.env.PORT || 5000;
app.use((0, cors_1.default)({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express_1.default.json({ limit: '50mb' }));
app.use((0, cookie_parser_1.default)());
app.use('/api/auth', auth_routes_1.default);
app.use('/api/users', user_routes_1.default);
app.use('/api/labs', lab_routes_1.default);
app.use('/api/resources', resource_routes_1.default);
app.use('/api/reservations', reservation_routes_1.default);
app.use('/api/affidavits', affidavit_routes_1.default);
app.use('/api/service-sheets', serviceSheet_routes_1.default);
app.use('/api/cycles', cycle_routes_1.default);
app.use('/api/stats', stats_routes_1.default);
app.use('/api/reports', report_routes_1.default);
app.use('/api/kardex', kardex_routes_1.default);
app.use('/api/notifications', notification_routes_1.default);
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});
// Error handling middleware (must be last)
app.use(errorHandler_1.errorHandler);
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
