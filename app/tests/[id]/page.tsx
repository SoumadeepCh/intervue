'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Copy, Check, Users, FileText, Calendar, Clock } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';
import ProtectedRoute from '@/components/ProtectedRoute';
import { format } from 'date-fns';

function TestDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const testId = params.id as string;
  const [test, setTest] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [testResponse, submissionsResponse] = await Promise.all([
          api.getTest(testId),
          api.getSubmissions(testId).catch(() => ({ submissions: [] })),
        ]);
        setTest(testResponse.test);
        setSubmissions(submissionsResponse.submissions || []);
      } catch (error: any) {
        console.error('Failed to load test:', error);
        router.push('/tests');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [testId, router]);

  const copyLink = () => {
    if (test) {
      const fullLink = `${window.location.origin}/tests/take/${test.permissionLink}`;
      navigator.clipboard.writeText(fullLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading || !test) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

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
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {test.title}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {test.description || 'No description'}
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Test Info */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Test Information
              </h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-gray-500" />
                  <span className="text-gray-700 dark:text-gray-300">
                    {test.questions.length} Questions
                  </span>
                </div>
                {test.duration && (
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-gray-500" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {test.duration} minutes
                    </span>
                  </div>
                )}
                {test.scheduledAt && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-gray-500" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {format(new Date(test.scheduledAt), 'MMM d, yyyy HH:mm')}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-gray-500" />
                  <span className="text-gray-700 dark:text-gray-300">
                    {submissions.length} Submissions
                  </span>
                </div>
              </div>
            </div>

            {/* Questions Preview */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Questions
              </h2>
              <div className="space-y-4">
                {(test.questions || []).map((question: any, index: number) => (
                  <div key={question.id} className="border-l-4 border-blue-500 pl-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Q{index + 1}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({question.type.toUpperCase()}) - {question.points} pts
                      </span>
                    </div>
                    <p className="text-gray-900 dark:text-white">{question.question}</p>
                    {question.type === 'mcq' && (
                      <div className="mt-2 space-y-1 ml-4">
                        {question.options.map((opt: any) => (
                          <div
                            key={opt.id}
                            className={`text-sm ${
                              opt.id === question.correctAnswer
                                ? 'text-green-600 dark:text-green-400 font-medium'
                                : 'text-gray-600 dark:text-gray-400'
                            }`}
                          >
                            {opt.id === question.correctAnswer && '✓ '}
                            {opt.text}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Permission Link */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Share Test
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Share this link with candidates to take the test
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={`${typeof window !== 'undefined' ? window.location.origin : ''}/tests/take/${test.permissionLink}`}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                  />
                  <button
                    onClick={copyLink}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Submissions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Submissions ({submissions.length})
              </h2>
              {submissions.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No submissions yet
                </p>
              ) : (
                <div className="space-y-3">
                  {submissions.map((submission) => (
                    <div
                      key={submission.id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-3"
                    >
                      <div className="font-medium text-gray-900 dark:text-white">
                        {submission.candidateName}
                      </div>
                      {submission.candidateEmail && (
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {submission.candidateEmail}
                        </div>
                      )}
                      <div className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                        {format(new Date(submission.submittedAt), 'MMM d, yyyy HH:mm')}
                      </div>
                      {submission.score !== undefined && (
                        <div className="mt-2 text-sm font-medium">
                          Score: {submission.score} / {submission.totalPoints}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TestDetails() {
  return (
    <ProtectedRoute requireAuth>
      <TestDetailsContent />
    </ProtectedRoute>
  );
}

