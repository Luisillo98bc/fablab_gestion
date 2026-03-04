"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendNewReservationEmail = exports.sendReservationStatusEmail = exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const transporter = nodemailer_1.default.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: Number(process.env.SMTP_PORT) || 2525,
    auth: {
        user: process.env.SMTP_USER || 'user',
        pass: process.env.SMTP_PASS || 'pass'
    }
});
const sendEmail = async (to, subject, html) => {
    try {
        const info = await transporter.sendMail({
            from: '"Fab Lab System" <no-reply@fablab.edu>',
            to,
            subject,
            html,
        });
        console.log('Message sent: %s', info.messageId);
        return info;
    }
    catch (error) {
        console.error('Error sending email:', error);
        // Don't throw error to avoid blocking the main flow
        return null;
    }
};
exports.sendEmail = sendEmail;
const sendReservationStatusEmail = async (to, status, reservationDetails, rejectionReason) => {
    const subject = `Estado Reserva FabLab: ${status}`;
    let html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Actualización de Reserva</h2>
            <p>Tu reserva ha sido <strong>${status === 'APPROVED' ? 'APROBADA' : 'RECHAZADA'}</strong>.</p>
            
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Laboratorio:</strong> ${reservationDetails.lab.name}</p>
                <p><strong>Fecha/Hora:</strong> ${new Date(reservationDetails.startTime).toLocaleString()}</p>
                <p><strong>Curso:</strong> ${reservationDetails.course} (NRC: ${reservationDetails.nrc})</p>
                <p><strong>Tema:</strong> ${reservationDetails.practiceTopic}</p>
                <p><strong>Docente:</strong> ${reservationDetails.teacherName}</p>
            </div>
    `;
    if (status === 'REJECTED' && rejectionReason) {
        html += `<p style="color: red;"><strong>Motivo de rechazo:</strong> ${rejectionReason}</p>`;
    }
    html += `<br><p>Sistema de Gestión Fab Lab</p></div>`;
    let attachments = [];
    if (status === 'APPROVED') {
        const startDate = new Date(reservationDetails.startTime);
        const endDate = new Date(reservationDetails.endTime);
        const formatICSDate = (date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//FabLab//Reservation//EN',
            'BEGIN:VEVENT',
            `UID:${reservationDetails.id}@fablab.edu`,
            `DTSTAMP:${formatICSDate(new Date())}`,
            `DTSTART:${formatICSDate(startDate)}`,
            `DTEND:${formatICSDate(endDate)}`,
            `SUMMARY:Práctica FabLab: ${reservationDetails.course}`,
            `DESCRIPTION:Tema: ${reservationDetails.practiceTopic}\\nNRC: ${reservationDetails.nrc}\\nLaboratorio: ${reservationDetails.lab.name}`,
            `LOCATION:${reservationDetails.lab.location || 'Fab Lab'}`,
            'STATUS:CONFIRMED',
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');
        attachments.push({
            filename: 'invite.ics',
            content: icsContent,
            contentType: 'text/calendar; method=PUBLISH'
        });
    }
    try {
        const info = await transporter.sendMail({
            from: '"Fab Lab System" <no-reply@fablab.edu>',
            to,
            subject,
            html,
            attachments
        });
        console.log('Message sent: %s', info.messageId);
        return info;
    }
    catch (error) {
        console.error('Error sending email:', error);
        return null;
    }
};
exports.sendReservationStatusEmail = sendReservationStatusEmail;
const sendNewReservationEmail = async (to, reservationDetails) => {
    const subject = `Nueva Solicitud de Reserva - ${reservationDetails.course}`;
    const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Nueva Reserva Pendiente</h2>
            <p>El estudiante <strong>${reservationDetails.user.fullName}</strong> ha solicitado una reserva.</p>
            
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Laboratorio:</strong> ${reservationDetails.lab.name}</p>
                <p><strong>Fecha:</strong> ${new Date(reservationDetails.date).toLocaleDateString()}</p>
                <p><strong>Horario:</strong> ${new Date(reservationDetails.startTime).toLocaleTimeString()} - ${new Date(reservationDetails.endTime).toLocaleTimeString()}</p>
                <p><strong>Curso:</strong> ${reservationDetails.course} (NRC: ${reservationDetails.nrc})</p>
                <p><strong>Tema:</strong> ${reservationDetails.practiceTopic}</p>
                <p><strong>Integrantes:</strong> ${reservationDetails.groupMembers ? reservationDetails.groupMembers.join(', ') : 'Ninguno'}</p>
            </div>
            
            <p>Ingresa al sistema para aprobar o rechazar.</p>
        </div>
    `;
    await (0, exports.sendEmail)(to, subject, html);
};
exports.sendNewReservationEmail = sendNewReservationEmail;
