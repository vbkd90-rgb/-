export type AppView = 'dashboard' | 'preview' | 'learning' | 'review' | 'test' | 'mistakes' | 'report';

export type Subject = 'english' | 'math' | 'chinese';

export type GradeLevel = '七年级 (Grade 7)' | '八年级 (Grade 8)' | '九年级 (Grade 9)';

export interface UserProfile {
  name: string;
  grade: GradeLevel;
  region: string; // e.g., 'Shenyang', 'Harbin'
  avatar?: string;
}

// Data structures for AI generated content
export interface StudyPoint {
  id: string;
  title: string;
  content: string;
  importance: 'high' | 'medium' | 'low';
  tags: string[]; // e.g., 'grammar', 'vocabulary'
  completed: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number; // 0-3
  explanation: string;
  userAnswerIndex?: number;
}

export interface MistakeRecord {
  id: string;
  question: QuizQuestion;
  dateAdded: string;
  reviewCount: number;
  mastered: boolean;
}

export interface TestResult {
  score: number;
  total: number;
  feedback: string;
  suggestion: string;
}

export enum LearningPhase {
  PREVIEW = 'PREVIEW',
  LEARNING = 'LEARNING',
  REVIEW = 'REVIEW',
  TEST = 'TEST'
}
