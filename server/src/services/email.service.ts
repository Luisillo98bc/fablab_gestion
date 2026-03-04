import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: Number(process.env.SMTP_PORT) || 2525,
    auth: {
        user: process.env.SMTP_USER || 'user',
        pass: process.env.SMTP_PASS || 'pass'
    }
});

export const sendEmail = async (to: string, subject: string, html: string) => {
    try {
        const info = await transporter.sendMail({
            from: '"Fab Lab System" <no-reply@fablab.edu>',
            to,
            subject,
            html,
        });
        console.log('Message sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        // Don't throw error to avoid blocking the main flow
        return null;
    }
};

export const sendReservationStatusEmail = async (to: string, status: 'APPROVED' | 'REJECTED', reservationDetails: any, rejectionReason?: string) => {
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

    let attachments: any[] = [];
    if (status === 'APPROVED') {
        const startDate = new Date(reservationDetails.startTime);
        const endDate = new Date(reservationDetails.endTime);
        const formatICSDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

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
    } catch (error) {
        console.error('Error sending email:', error);
        return null;
    }
};

export const sendNewReservationEmail = async (to: string, reservationDetails: any) => {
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
                <p><strong>Integrantes:</strong> ${reservationDetails.groupMembers && Array.isArray(reservationDetails.groupMembers) && reservationDetails.groupMembers.length > 0 ? (reservationDetails.groupMembers as any[]).map(m => m.fullName + ' (' + m.email + ')').join(', ') : 'Ninguno'}</p>
            </div>
            
            <p>Ingresa al sistema para aprobar o rechazar.</p>
        </div>
    `;

    await sendEmail(to, subject, html);
};
