export type Emotion = 'feliz' | 'triste' | 'enojado' | 'sorprendido' | 'neutral' | 'miedo';
export type Gender = 'masculino' | 'femenino';

export interface Detection {
  id: string;
  emotion: Emotion;
  gender: Gender;
  confidence: number;
  timestamp: string;
}

export interface EmotionColors {
  [key: string]: {
    primary: string;
    secondary: string;
    gradient: string[];
  };
}

export const emotionColors: EmotionColors = {
  feliz: {
    primary: '#fbbf24',
    secondary: '#fef3c7',
    gradient: ['#fbbf24', '#f59e0b'],
  },
  triste: {
    primary: '#3b82f6',
    secondary: '#dbeafe',
    gradient: ['#3b82f6', '#2563eb'],
  },
  enojado: {
    primary: '#ef4444',
    secondary: '#fee2e2',
    gradient: ['#ef4444', '#dc2626'],
  },
  sorprendido: {
    primary: '#f97316',
    secondary: '#ffedd5',
    gradient: ['#f97316', '#ea580c'],
  },
  neutral: {
    primary: '#6b7280',
    secondary: '#f3f4f6',
    gradient: ['#6b7280', '#4b5563'],
  },
  miedo: {
    primary: '#8b5cf6',
    secondary: '#ede9fe',
    gradient: ['#8b5cf6', '#7c3aed'],
  },
};

export const emotionEmojis: Record<Emotion, string> = {
  feliz: '😊',
  triste: '😢',
  enojado: '😠',
  sorprendido: '😮',
  neutral: '😐',
  miedo: '😨',
};

export const genderEmojis: Record<Gender, string> = {
  masculino: '👨',
  femenino: '👩',
};
