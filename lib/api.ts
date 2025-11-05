'use client';

const API_BASE = '/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(data.error || 'Request failed', response.status, data);
  }

  return data;
}

export const api = {
  // Auth
  register: (email: string, password: string, name: string, role?: string) =>
    request<{ user: any; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, role }),
    }),

  login: (email: string, password: string) =>
    request<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: () => request<{ user: any }>('/auth/me'),

  // Tests
  getTests: () => request<{ tests: any[] }>('/tests'),
  
  getTest: (id: string) => request<{ test: any }>(`/tests/${id}`),
  
  getTestByLink: (linkId: string) => request<{ test: any }>(`/tests/link/${linkId}`),
  
  createTest: (testData: any) =>
    request<{ test: any }>('/tests', {
      method: 'POST',
      body: JSON.stringify(testData),
    }),

  updateTest: (id: string, testData: any) =>
    request<{ test: any }>(`/tests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(testData),
    }),

  deleteTest: (id: string) =>
    request<{ message: string }>(`/tests/${id}`, {
      method: 'DELETE',
    }),

  // Submissions
  getSubmissions: (testId: string) =>
    request<{ submissions: any[] }>(`/submissions?testId=${testId}`),

  submitTest: (submissionData: any) =>
    request<{ submission: any }>('/submissions', {
      method: 'POST',
      body: JSON.stringify(submissionData),
    }),

  // Interviews
  getInterviews: () => request<{ interviews: any[] }>('/interviews'),

  createInterview: (interviewData: any) =>
    request<{ interview: any }>('/interviews', {
      method: 'POST',
      body: JSON.stringify(interviewData),
    }),

  getInterview: (roomId: string) =>
    request<{ interview: any }>(`/interviews/${roomId}`),

  updateInterview: (roomId: string, interviewData: any) =>
    request<{ interview: any }>(`/interviews/${roomId}`, {
      method: 'PUT',
      body: JSON.stringify(interviewData),
    }),

  // Rooms
  getRoom: (roomId: string) => request<{ room: any }>(`/rooms/${roomId}`),

  updateRoom: (roomId: string, roomData: any) =>
    request<{ room: any }>(`/rooms/${roomId}`, {
      method: 'PUT',
      body: JSON.stringify(roomData),
    }),
};

