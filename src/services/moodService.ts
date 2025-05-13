import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export interface MoodCheck {
  mood: number;
  note?: string;
  created_at: string;
}

export const moodService = {
  async submitMood(mood: number, note?: string) {
    try {
      const response = await axios.post(
        `${API_URL}/mood/check/`,
        { mood, note },
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error('Error submitting mood:', error);
      throw error;
    }
  },

  async getMoodHistory() {
    try {
      const response = await axios.get(`${API_URL}/mood/history/`, {
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching mood history:', error);
      throw error;
    }
  }
};
