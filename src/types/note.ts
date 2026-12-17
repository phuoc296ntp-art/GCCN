export type PriorityLevel = 'urgent' | 'important' | 'normal' | 'chill';

export type BgOptionId =
  | 'cream'
  | 'lemon'
  | 'mint'
  | 'sky'
  | 'lavender'
  | 'coral'
  | 'ocean'
  | 'sunset';

export type SortMode =
  | 'custom'
  | 'priority'
  | 'newest'
  | 'reminder'
  | 'title';

export type FilterView =
  | 'all'
  | 'pinned'
  | 'reminders'
  | 'collaborators'
  | PriorityLevel;

export type ThemeMode = 'light' | 'warm' | 'dark';

export interface TaskItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Collaborator {
  id: string;
  name: string;
  email: string;
  color: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  emoji: string;
  bgId: BgOptionId;
  priority: PriorityLevel;
  pinned: boolean;
  reminder: string | null; // ISO datetime string or null
  collaborators: Collaborator[];
  image: string | null;
  tasks: TaskItem[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  photoURL?: string | null;
  provider: 'google' | 'local';
}

export interface LocalUserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface StoredCredential {
  email: string;
  password: string;
  name: string;
  savedAt: string;
}

export type LifestyleCategory = 'food' | 'drink' | 'routine' | 'custom';

export interface WeatherData {
  city: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  emoji: string;
  lifestyleTip: string;
  updatedAt: string;
  source: string;
}

export interface WikiSummaryData {
  title: string;
  description: string;
  extract: string;
  thumbnail: string | null;
  url: string;
  source: string;
}

export interface ExchangeRatesData {
  base: string;
  amount: number;
  date: string;
  rates: Record<string, number>;
  vndAmount: number | null;
  source: string;
}

export interface HolidayItem {
  date: string;
  localName: string;
  name: string;
  daysLeft: number;
}

export interface HolidaysResponseData {
  holidays: HolidayItem[];
  quote: {
    quote: string;
    tag: string;
  };
  source: string;
}
