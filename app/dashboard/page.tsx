'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Video, Plus, Calendar, Users, Clock, Copy, Check } from 'lucide-react';
import { format } from 'date-fns';

interface Interview {
  id: string;
  title: string;
  date: Date;
  participants: number;
  status: 'scheduled' | 'ongoing' | 'completed';
}

export default function Dashboard() {
  const router = useRouter();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Mock interviews data
  const [interviews] = useState<Interview[]>([
    {
      id: '1',
      title: 'Software Engineer Interview',
      date: new Date(Date.now() + 86400000),
      participants: 2,
      status: 'scheduled',
    },
    {
      id: '2',
      title: 'Product Manager Interview',
      date: new Date(),
      participants: 3,
      status: 'ongoing',
    },
  ]);

  const handleCreateInterview = () => {
    const id = Math.random().toString(36).substring(7);
    router.push(`/interview/new?id=${id}`);
  };

  const handleJoinInterview = (id: string) => {
    router.push(`/interview/${id}`);
  };

  const copyToClipboard = (id: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/interview/${id}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Interview Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage and join your interviews
            </p>
          </div>
          <div className="flex gap-4">
            <Link
              href="/"
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Home
            </Link>
            <Link
              href="/tests"
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 transition-colors"
            >
              Tests
            </Link>
            <Link
              href="/interview/join"
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
            >
              <Video className="h-5 w-5" />
              Join Interview
            </Link>
            <button
              onClick={handleCreateInterview}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              New Interview
            </button>
          </div>
        </div>

        {/* Interviews Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {interviews.map((interview) => (
            <div
              key={interview.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <Video className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {interview.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {format(interview.date, 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    interview.status === 'ongoing'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : interview.status === 'scheduled'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                  }`}
                >
                  {interview.status}
                </span>
              </div>

              <div className="flex items-center gap-4 mb-4 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>{interview.participants} participants</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{format(interview.date, 'HH:mm')}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleJoinInterview(interview.id)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Join Interview
                </button>
                <button
                  onClick={() => copyToClipboard(interview.id)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  title="Copy link"
                >
                  {copiedId === interview.id ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Link
              href="/interview/new"
              className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-600 dark:hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-left"
            >
              <Plus className="h-6 w-6 text-gray-400 mb-2" />
              <div className="font-medium text-gray-900 dark:text-white">
                Create New Interview
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Start a new interview session
              </div>
            </Link>
            <Link
              href="/interview/join"
              className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-purple-600 dark:hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors text-left"
            >
              <Video className="h-6 w-6 text-gray-400 mb-2" />
              <div className="font-medium text-gray-900 dark:text-white">
                Join Existing Interview
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Enter a room ID to join an interview
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

