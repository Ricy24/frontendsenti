// src/pages/diary/types.ts
export interface DiaryEntry {
    id: string | number;
    title?: string;
    content: string;
    day_name: string;
    is_empty?: boolean;
    emotion?: string;
    conversations?: ChatMessage[];
  }
  
  export interface DayEntries {
    date: string;
    dominant_emotion: string | null;
    entries: DiaryEntry[];
  }
  
  export interface CalendarDay {
    date: string;
    has_entry: boolean;
    is_empty?: boolean;
  }
  
  export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
  }
  
  export interface DiaryEntriesResponse {
    entries: DayEntries[];
    calendar: CalendarDay[];
    current_streak: number;
  }
  
  export interface CreateDiaryEntryResponse {
    id: string | number;
    title?: string;
    content: string;
    day_name: string;
    is_empty: boolean;
    emotion: string;
    date: string;
    current_streak: number;
    message: string;
  }
  
  export interface TalkAboutEntryResponse {
    message: string;
  }
  
  export const emotionOptions = [
    { value: 'alegre', label: 'Día alegre', icon: '😊', color: 'bg-yellow-100' },
    { value: 'triste', label: 'Día triste', icon: '😔', color: 'bg-blue-100' },
    { value: 'productivo', label: 'Día productivo', icon: '💼', color: 'bg-green-100' },
    { value: 'estresante', label: 'Día estresante', icon: '😓', color: 'bg-red-100' },
    { value: 'gratitud', label: 'Día de gratitud', icon: '🙏', color: 'bg-purple-100' },
    { value: 'caotico', label: 'Día caótico', icon: '🌀', color: 'bg-orange-100' },
    { value: 'relajante', label: 'Día relajante', icon: '🧘', color: 'bg-teal-100' },
    { value: 'emocionante', label: 'Día emocionante', icon: '🎉', color: 'bg-pink-100' },
    { value: 'reflexion', label: 'Día de reflexión', icon: '🤔', color: 'bg-indigo-100' },
    { value: 'vacio', label: 'Día vacío', icon: '😶', color: 'bg-gray-100' },
  ];