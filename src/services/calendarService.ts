import axios from 'axios';

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  description?: string;
  type: 'appointment' | 'session' | 'task';
}

export const calendarService = {
  async getEvents(): Promise<CalendarEvent[]> {
    const response = await axios.get('http://localhost:8000/api/calendar/events/', {
      withCredentials: true
    });
    return response.data.events;
  },

  async addEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
    const response = await axios.post('http://localhost:8000/api/calendar/events/', event, {
      withCredentials: true
    });
    return response.data;
  },

  async updateEvent(id: string, event: Partial<CalendarEvent>): Promise<CalendarEvent> {
    const response = await axios.put(`http://localhost:8000/api/calendar/events/${id}/`, event, {
      withCredentials: true
    });
    return response.data;
  },

  async deleteEvent(id: string): Promise<void> {
    await axios.delete(`http://localhost:8000/api/calendar/events/${id}/`, {
      withCredentials: true
    });
  }
};
