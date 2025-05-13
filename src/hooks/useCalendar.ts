import { useState, useEffect } from 'react';
import axios from 'axios';

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
}

interface Appointment {
  id: number;
  title: string;
  description: string;
  date: string;
}

export const useCalendar = () => {
  const [date, setDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    fetchEvents(date);
    fetchAppointments();
  }, [date]);

  const fetchEvents = async (selectedDate: Date) => {
    try {
      const response = await axios.get(`/api/calendar/events/`, {
        params: {
          date: selectedDate.toISOString().split('T')[0]
        }
      });
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
      setEvents([]);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('/api/calendar/appointments/');
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setAppointments([]);
    }
  };

  return {
    date,
    setDate,
    events,
    appointments
  };
};
