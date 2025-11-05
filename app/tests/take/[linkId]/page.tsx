'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';
import { Clock, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

function TakeTestContent() {
  const params = useParams();
  const router = useRouter();
  const linkId = params.linkId as string;
  const { user } = useAuthStore();
  
  const [test, setTest] = useState<any>(null);
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  useEffect(() => {
    const loadTest = async () => {
      try {
        const response = await api.getTestByLink(linkId);
        if (!response.test) {
          alert('Test not found or link is invalid');
          router.push('/');
          return;
        }
        setTest(response.test);
        if (response.test.duration) {
          setTimeRemaining(response.test.duration * 60); // Convert to seconds
        }
        // Pre-fill name if user is logged in
        if (user) {
          setCandidateName(user.name);
          setCandidateEmail(user.email);
        }
      } catch (error: any) {
        alert('Failed to load test: ' + (error.message || 'Test not found'));
        router.push('/');
      }
    };
    loadTest();
  }, [linkId, user]);

  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0 || !started || submitted) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, started, submitted]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (!candidateName.trim()) {
      alert('Please enter your name');
      return;
    }
    setStarted(true);
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length === 0 && test.questions.length > 0) {
      if (!confirm('You haven\'t answered any questions. Submit anyway?')) {
        return;
      }
    }

    try {
      const testId = test._id || test.id;
      await api.submitTest({
        testId,
        candidateName: candidateName.trim(),
        candidateEmail: candidateEmail.trim() || undefined,
        candidateId: user?.id || undefined,
        answers,
      });
      setSubmitted(true);
    } catch (error: any) {
      alert('Failed to submit test: ' + (error.message || 'Unknown error'));
    }
  };

  if (!test) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading test...</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Test Submitted!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Thank you for completing the assessment. Your responses have been recorded.
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {test.title}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {test.description || 'No description provided'}
          </p>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
              Test Information
            </h3>
            <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
              <li>• Total Questions: {test.questions.length}</li>
              {test.duration && <li>• Duration: {test.duration} minutes</li>}
              <li>• Total Points: {test.questions.reduce((sum: number, q: any) => sum + q.points, 0)}</li>
            </ul>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Your Name *
              </label>
              <input
                type="text"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email (Optional)
              </label>
              <input
                type="email"
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <button
              onClick={handleStart}
              disabled={!candidateName.trim()}
              className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Start Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header with Timer */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {test.title}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Candidate: {candidateName}
            </p>
          </div>
          {timeRemaining !== null && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
              <Clock className="h-5 w-5 text-red-600 dark:text-red-400" />
              <span className="text-lg font-semibold text-red-600 dark:text-red-400">
                {formatTime(timeRemaining)}
              </span>
            </div>
          )}
        </div>

        {/* Questions */}
        <div className="space-y-6">
          {test.questions.map((question: any, index: number) => (
            <div
              key={question.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
            >
              <div className="mb-4">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Question {index + 1} of {test.questions.length}
                </span>
                <span className="ml-2 text-sm text-gray-500 dark:text-gray-500">
                  ({question.points} {question.points === 1 ? 'point' : 'points'})
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {question.question}
              </h3>

              {question.type === 'mcq' ? (
                <div className="space-y-3">
                  {question.options.map((option: any) => (
                    <label
                      key={option.id}
                      className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                        answers[question.id] === option.id
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={option.id}
                        checked={answers[question.id] === option.id}
                        onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                        className="h-4 w-4 text-blue-600"
                      />
                      <span className="text-gray-900 dark:text-white">{option.text}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <textarea
                  value={answers[question.id] || ''}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  placeholder="Type your answer here..."
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSubmit}
            className="px-8 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold text-lg flex items-center gap-2"
          >
            <CheckCircle className="h-5 w-5" />
            Submit Test
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TakeTest() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    }>
      <TakeTestContent />
    </Suspense>
  );
}

