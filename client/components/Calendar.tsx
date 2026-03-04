'use client';

import React from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';

interface CalendarProps {
    events: any[];
    onEventClick?: (event: any) => void;
}

const Calendar: React.FC<CalendarProps> = ({ events, onEventClick }) => {
    return (
        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay'
                }}
                locale={esLocale}
                events={events}
                eventClick={onEventClick}
                height="auto"
                eventTimeFormat={{
                    hour: '2-digit',
                    minute: '2-digit',
                    meridiem: false
                }}
                eventContent={(arg) => {
                    return (
                        <div className="flex flex-col overflow-hidden text-xs p-1">
                            <span className="font-bold truncate">{arg.timeText}</span>
                            <span className="truncate">{arg.event.title}</span>
                        </div>
                    );
                }}
            />
        </div>
    );
};

export default Calendar;
