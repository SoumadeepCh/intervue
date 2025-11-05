'use client';

import { useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Video, ArrowLeft, Copy, Check, User } from 'lucide-react';
import Link from 'next/link';

function JoinInterviewContent() {
  const router = useRouter();
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const [error, setError] = useState('');

  const handleJoin = () => {
    if (!roomId.trim()) {
      setError('Please enter a room ID');
      return;
    }
    if (!userName.trim()) {
      setError('Please enter your name');
      return;
    }

    localStorage.setItem('interviewUserName', userName.trim());
    // Generate user ID if not exists
    const userId = localStorage.getItem('interviewUserId') || `user_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    localStorage.setItem('interviewUserId', userId);
    
    router.push(`/interview/${roomId.trim()}`);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setRoomId(text.trim());
      setError('');
    } catch (err) {
      // Fallback if clipboard API fails
      setError('Unable to read from clipboard. Please paste manually.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/dashboard"
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Join Interview
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Enter the room ID to join an existing interview
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Room ID Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Room ID
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={roomId}
                onChange={(e) => {
                  setRoomId(e.target.value);
                  setError('');
                }}
                onKeyPress={(e) => e.key === 'Enter' && handleJoin()}
                placeholder="Enter or paste room ID"
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handlePaste}
                className="px-4 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors flex items-center gap-2"
                title="Paste from clipboard"
              >
                <Copy className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                <span className="hidden sm:inline text-sm">Paste</span>
              </button>
            </div>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Ask the interviewer for the room ID or paste it from your clipboard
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
                onChange={(e) => {
                  setUserName(e.target.value);
                  setError('');
                }}
                onKeyPress={(e) => e.key === 'Enter' && handleJoin()}
                placeholder="Enter your name"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
            </div>
          )}

          {/* Join Button */}
          <button
            onClick={handleJoin}
            disabled={!roomId.trim() || !userName.trim()}
            className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Join Interview
            <Video className="h-5 w-5" />
          </button>

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h3 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
              Tips for joining
            </h3>
            <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
              <li>• Make sure you have the correct room ID from the interviewer</li>
              <li>• Grant camera and microphone permissions when prompted</li>
              <li>• Check your internet connection for the best experience</li>
              <li>• Use headphones to avoid echo</li>
            </ul>
          </div>

          {/* Alternative Actions */}
          <div className="text-center pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Don't have a room ID?
            </p>
            <Link
              href="/interview/new"
              className="inline-block px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium"
            >
              Create New Interview Instead
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function JoinInterview() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    }>
      <JoinInterviewContent />
    </Suspense>
  );
}

