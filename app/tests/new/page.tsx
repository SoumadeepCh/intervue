'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2, Save, X } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';
import ProtectedRoute from '@/components/ProtectedRoute';
import type { Question, MCQQuestion, WrittenQuestion } from '@/lib/testStore';

function CreateTestContent() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState<number | undefined>();
  const [scheduledAt, setScheduledAt] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionType, setCurrentQuestionType] = useState<'mcq' | 'written'>('mcq');

  const addMCQQuestion = () => {
    const newQuestion: MCQQuestion = {
      id: `q_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      type: 'mcq',
      question: '',
      options: [
        { id: 'opt1', text: '' },
        { id: 'opt2', text: '' },
        { id: 'opt3', text: '' },
        { id: 'opt4', text: '' },
      ],
      correctAnswer: 'opt1',
      points: 1,
    };
    setQuestions([...questions, newQuestion]);
  };

  const addWrittenQuestion = () => {
    const newQuestion: WrittenQuestion = {
      id: `q_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      type: 'written',
      question: '',
      answer: '',
      points: 5,
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(questions.map((q) => (q.id === id ? { ...q, ...updates } : q)));
  };

  const updateMCQOption = (questionId: string, optionId: string, text: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.type === 'mcq') {
          return {
            ...q,
            options: q.options.map((opt) => (opt.id === optionId ? { ...opt, text } : opt)),
          };
        }
        return q;
      })
    );
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert('Please enter a test title');
      return;
    }
    if (questions.length === 0) {
      alert('Please add at least one question');
      return;
    }

    // Validate questions
    for (const q of questions) {
      if (!q.question.trim()) {
        alert('All questions must have text');
        return;
      }
      if (q.type === 'mcq') {
        const mcq = q as MCQQuestion;
        if (mcq.options.some((opt) => !opt.text.trim())) {
          alert('All MCQ options must be filled');
          return;
        }
      }
    }

    try {
      const response = await api.createTest({
        title: title.trim(),
        description: description.trim(),
        duration,
        scheduledAt: scheduledAt || undefined,
        questions,
        isActive: true,
      });

      const testId = response.test._id || response.test.id;
      router.push(`/tests/${testId}`);
    } catch (error: any) {
      alert(error.message || 'Failed to create test');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/tests"
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Create New Test
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Create an assessment with MCQ or written questions
            </p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Test Details */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Test Details
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Test Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Frontend Developer Assessment"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Test description and instructions"
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    value={duration || ''}
                    onChange={(e) => setDuration(e.target.value ? parseInt(e.target.value) : undefined)}
                    placeholder="Optional"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Scheduled Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Questions ({questions.length})
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={addMCQQuestion}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add MCQ
                </button>
                <button
                  onClick={addWrittenQuestion}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 text-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add Written
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {questions.map((question, index) => (
                <div
                  key={question.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Question {index + 1} ({question.type.toUpperCase()})
                    </span>
                    <button
                      onClick={() => removeQuestion(question.id)}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded text-red-600 dark:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Question
                      </label>
                      <textarea
                        value={question.question}
                        onChange={(e) => updateQuestion(question.id, { question: e.target.value })}
                        placeholder="Enter your question"
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      />
                    </div>

                    {question.type === 'mcq' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Options
                          </label>
                          <div className="space-y-2">
                            {(question as MCQQuestion).options.map((option, optIndex) => (
                              <div key={option.id} className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name={`correct-${question.id}`}
                                  checked={(question as MCQQuestion).correctAnswer === option.id}
                                  onChange={() => updateQuestion(question.id, { correctAnswer: option.id })}
                                  className="h-4 w-4 text-blue-600"
                                />
                                <input
                                  type="text"
                                  value={option.text}
                                  onChange={(e) => updateMCQOption(question.id, option.id, e.target.value)}
                                  placeholder={`Option ${optIndex + 1}`}
                                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    <div className="flex items-center gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Points
                        </label>
                        <input
                          type="number"
                          value={question.points}
                          onChange={(e) => updateQuestion(question.id, { points: parseInt(e.target.value) || 0 })}
                          min="1"
                          className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {questions.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No questions added yet. Click "Add MCQ" or "Add Written" to get started.
                </div>
              )}
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end gap-4">
            <Link
              href="/tests"
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </Link>
            <button
              onClick={handleSave}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Save className="h-5 w-5" />
              Save Test
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CreateTest() {
  return (
    <ProtectedRoute requireAuth requireRole="employer">
      <CreateTestContent />
    </ProtectedRoute>
  );
}

