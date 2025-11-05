import { create } from 'zustand';

export interface MCQOption {
  id: string;
  text: string;
}

export interface MCQQuestion {
  id: string;
  type: 'mcq';
  question: string;
  options: MCQOption[];
  correctAnswer: string; // ID of correct option
  points: number;
}

export interface WrittenQuestion {
  id: string;
  type: 'written';
  question: string;
  answer?: string; // For reference answer
  points: number;
}

export type Question = MCQQuestion | WrittenQuestion;

export interface Test {
  id: string;
  title: string;
  description: string;
  createdBy: string;
  createdAt: Date;
  scheduledAt?: Date;
  duration?: number; // in minutes
  questions: Question[];
  permissionLink: string;
  isActive: boolean;
  submissions: TestSubmission[];
}

export interface TestSubmission {
  id: string;
  testId: string;
  candidateName: string;
  candidateEmail?: string;
  answers: Record<string, string>; // questionId -> answer
  submittedAt: Date;
  score?: number;
  totalPoints: number;
}

interface TestState {
  tests: Test[];
  
  createTest: (test: Omit<Test, 'id' | 'permissionLink' | 'createdAt' | 'submissions'>) => string;
  updateTest: (id: string, updates: Partial<Test>) => void;
  deleteTest: (id: string) => void;
  getTest: (id: string) => Test | undefined;
  getTestByLink: (linkId: string) => Test | undefined;
  submitTest: (testId: string, submission: Omit<TestSubmission, 'id' | 'testId' | 'submittedAt' | 'score'>) => void;
  getTestSubmissions: (testId: string) => TestSubmission[];
}

const generateLink = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const useTestStore = create<TestState>((set, get) => ({
  tests: [],

  createTest: (testData) => {
    const id = `test_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const permissionLink = generateLink();
    
    const newTest: Test = {
      ...testData,
      id,
      permissionLink,
      createdAt: new Date(),
      submissions: [],
      isActive: true,
    };

    set((state) => ({
      tests: [...state.tests, newTest],
    }));

    // Store in localStorage for persistence
    const stored = localStorage.getItem('tests');
    const tests = stored ? JSON.parse(stored) : [];
    tests.push(newTest);
    localStorage.setItem('tests', JSON.stringify(tests));

    return id;
  },

  updateTest: (id, updates) => {
    set((state) => ({
      tests: state.tests.map((test) =>
        test.id === id ? { ...test, ...updates } : test
      ),
    }));

    // Update localStorage
    const stored = localStorage.getItem('tests');
    if (stored) {
      const tests: Test[] = JSON.parse(stored);
      const updated = tests.map((test) =>
        test.id === id ? { ...test, ...updates } : test
      );
      localStorage.setItem('tests', JSON.stringify(updated));
    }
  },

  deleteTest: (id) => {
    set((state) => ({
      tests: state.tests.filter((test) => test.id !== id),
    }));

    // Update localStorage
    const stored = localStorage.getItem('tests');
    if (stored) {
      const tests: Test[] = JSON.parse(stored);
      const filtered = tests.filter((test) => test.id !== id);
      localStorage.setItem('tests', JSON.stringify(filtered));
    }
  },

  getTest: (id) => {
    return get().tests.find((test) => test.id === id);
  },

  getTestByLink: (linkId) => {
    return get().tests.find((test) => test.permissionLink === linkId);
  },

  submitTest: (testId, submissionData) => {
    const test = get().tests.find((t) => t.id === testId);
    if (!test) return;

    // Calculate score
    let score = 0;
    let totalPoints = 0;

    test.questions.forEach((question) => {
      totalPoints += question.points;
      const userAnswer = submissionData.answers[question.id];
      
      if (question.type === 'mcq') {
        if (userAnswer === question.correctAnswer) {
          score += question.points;
        }
      }
      // Written questions need manual grading, so score stays 0 for now
    });

    const submission: TestSubmission = {
      ...submissionData,
      id: `submission_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      testId,
      submittedAt: new Date(),
      score,
      totalPoints,
    };

    set((state) => ({
      tests: state.tests.map((test) =>
        test.id === testId
          ? { ...test, submissions: [...test.submissions, submission] }
          : test
      ),
    }));

    // Update localStorage
    const stored = localStorage.getItem('tests');
    if (stored) {
      const tests: Test[] = JSON.parse(stored);
      const updated = tests.map((test) =>
        test.id === testId
          ? { ...test, submissions: [...test.submissions, submission] }
          : test
      );
      localStorage.setItem('tests', JSON.stringify(updated));
    }
  },

  getTestSubmissions: (testId) => {
    const test = get().tests.find((t) => t.id === testId);
    return test?.submissions || [];
  },
}));

// Load tests from localStorage on initialization
if (typeof window !== 'undefined') {
  const stored = localStorage.getItem('tests');
  if (stored) {
    try {
      const tests = JSON.parse(stored);
      // Convert date strings back to Date objects
      const parsedTests = tests.map((test: any) => ({
        ...test,
        createdAt: new Date(test.createdAt),
        scheduledAt: test.scheduledAt ? new Date(test.scheduledAt) : undefined,
        submissions: (test.submissions || []).map((sub: any) => ({
          ...sub,
          submittedAt: new Date(sub.submittedAt),
        })),
      }));
      useTestStore.setState({ tests: parsedTests });
    } catch (error) {
      console.error('Error loading tests from localStorage:', error);
    }
  }
}

