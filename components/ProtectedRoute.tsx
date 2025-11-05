'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireRole?: 'employer' | 'candidate';
}

export default function ProtectedRoute({
  children,
  requireAuth = true,
  requireRole,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { isAuthenticated, user, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    if (requireAuth) {
      checkAuth();
      if (!isLoading && !isAuthenticated) {
        router.push('/auth/login');
      } else if (
        !isLoading &&
        isAuthenticated &&
        requireRole &&
        user?.role !== requireRole
      ) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, isLoading, requireAuth, requireRole, user, router]);

  if (isLoading || (requireAuth && !isAuthenticated)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (requireRole && user?.role !== requireRole) {
    return null;
  }

  return <>{children}</>;
}

