'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Video, User, ArrowRight, Copy, Check } from 'lucide-react';

function NewInterviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [interviewId, setInterviewId] = useState('');
  const [userName, setUserName] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Get interview ID from URL or generate new one
    const id = searchParams.get('id') || Math.random().toString(36).substring(7);
    setInterviewId(id);

    // Get or set user name
    const storedName = localStorage.getItem('interviewUserName');
    if (storedName) {
      setUserName(storedName);
    }
  }, [searchParams]);

  const handleStart = () => {
    if (userName.trim()) {
      localStorage.setItem('interviewUserName', userName.trim());
      // Generate user ID if not exists
      const userId = localStorage.getItem('interviewUserId') || `user_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      localStorage.setItem('interviewUserId', userId);
      router.push(`/interview/${interviewId}`);
    } else {
      alert('Please enter your name');
    }
  };

  const copyLink = () => {
    const link = `${window.location.origin}/interview/${interviewId}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <Video className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Create New Interview
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Set up your interview room and invite participants
          </p>
        </div>

        <div className="space-y-6">
          {/* Interview ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Interview Room ID
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={interviewId}
                readOnly
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white font-mono"
              />
              <button
                onClick={copyLink}
                className="px-4 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                {copied ? (
                  <Check className="h-5 w-5 text-green-600" />
                ) : (
                  <Copy className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                )}
              </button>
            </div>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Share this ID with participants to join the interview. They can paste it on the Join page.
            </p>
          </div>

          {/* User Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Your Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => e.key === 'Enter' && handleStart()}
              />
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={handleStart}
            disabled={!userName.trim()}
            className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Start Interview
            <ArrowRight className="h-5 w-5" />
          </button>

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h3 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
              Before you start
            </h3>
            <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
              <li>• Ensure your camera and microphone are working</li>
              <li>• Grant browser permissions for video and audio</li>
              <li>• Share the room ID with participants</li>
              <li>• Test your connection before starting</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewInterview() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    }>
      <NewInterviewContent />
    </Suspense>
  );
}

