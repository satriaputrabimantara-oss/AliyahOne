
export type Subject = 'Mathematics' | 'Physics' | 'Biology' | 'History' | 'Economics' | 'English' | 'General';
export type Grade = '10' | '11' | '12';

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  image?: string;
  groundingSources?: Array<{ title: string; uri: string }>;
}

export interface ChatSession {
  id: string;
  title: string;
  subject: Subject;
  messages: Message[];
  lastActive: Date;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizSession {
  grade: Grade;
  subject: Subject;
  questions: QuizQuestion[];
}

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string; // ISO Date YYYY-MM-DD
  totalTimeToday: number; // in seconds
  messagesSentToday: number;
  quizzesDoneToday: number;
  completedMissionsToday: string[]; // IDs of rewarded missions
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  rewardXP: number;
  completed: boolean;
}

export interface AppNotification {
  id: string;
  message: string;
  type: 'xp' | 'mission' | 'level';
  val?: number;
}
