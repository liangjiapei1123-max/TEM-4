
export enum SectionType {
  DICTATION = 'Dictation',
  LISTENING = 'Listening',
  GRAMMAR_VOCAB = 'Language Usage',
  CLOZE = 'Cloze',
  READING = 'Reading',
  WRITING = 'Writing'
}

export interface Question {
  id: string;
  type: SectionType;
  content: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  category: string;
}

export interface MistakeEntry extends Question {
  userAnswer: string;
  timestamp: number;
}

export interface VocabularyItem {
  id: string;
  word: string;
  meaning: string;
  example: string;
  addedAt: number;
}

export interface WritingTemplate {
  id: string;
  title: string;
  type: 'Argumentative' | 'Note-writing';
  structure: string;
  phrases: string[];
}

export interface GrammarRule {
  id: string;
  title: string;
  description: string;
  examples: string[];
}
