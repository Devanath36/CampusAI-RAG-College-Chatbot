/**
 * CampusAI Centralized API Client
 * Single source of truth for all network communication between React frontend and Express backend.
 * Handles JWT/token injection, standard error codes, multipart uploads, and session expiration.
 */

import { AuthUser, CampusDocument, ChatMessage, ConversationThread, SavedAnswer } from '../types';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  // Backward compatibility fields
  message?: any;
  response?: any;
  documents?: any;
  conversations?: any;
  savedAnswers?: any;
  stats?: any;
  analytics?: any;
  users?: any;
  token?: string;
  user?: AuthUser;
}

export class ApiError extends Error {
  code: string;
  status: number;
  details?: any;

  constructor(message: string, code = 'INTERNAL_ERROR', status = 500, details?: any) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

// Error Code to User-Friendly Message Mapping
export const ERROR_MESSAGES: Record<string, string> = {
  DATABASE_ERROR: 'A database error occurred. Please try again in a moment.',
  UNAUTHORIZED: 'Your session has expired or you are not signed in. Please sign in again.',
  FORBIDDEN: 'You do not have permission to access this resource.',
  VALIDATION_ERROR: 'Please check your inputs and try again.',
  EMPTY_DOCUMENT: 'The attached document could not be read or is empty. Please check the file.',
  TEXT_EXTRACTION_FAILED: 'Could not extract readable text from the document. Please verify the file format.',
  DOCUMENT_TOO_LARGE: 'The document exceeds the maximum supported file size limit (25 MB).',
  AI_SERVICE_ERROR: 'The AI grounding service is temporarily busy. Please try again.',
  NOT_FOUND: 'The requested resource could not be found.',
  NETWORK_ERROR: 'Unable to connect to the CampusAI server. Please check your internet connection.',
  INTERNAL_ERROR: 'An unexpected server error occurred. Please try again.',
};

export function getFriendlyErrorMessage(code: string, fallbackMessage?: string): string {
  if (ERROR_MESSAGES[code]) {
    return ERROR_MESSAGES[code];
  }
  return fallbackMessage || 'An unexpected error occurred. Please try again.';
}

export type ResponseInterceptor = (error: ApiError) => void;
const responseInterceptors: ResponseInterceptor[] = [];

export function addResponseInterceptor(interceptor: ResponseInterceptor): () => void {
  responseInterceptors.push(interceptor);
  return () => {
    const idx = responseInterceptors.indexOf(interceptor);
    if (idx >= 0) responseInterceptors.splice(idx, 1);
  };
}

export function notifyGlobalError(error: ApiError) {
  // Trigger custom response interceptors
  responseInterceptors.forEach((fn) => {
    try {
      fn(error);
    } catch (e) {
      console.error('Error in response interceptor:', e);
    }
  });

  // Dispatch custom window event for UI components
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('campusai:global_error', {
        detail: {
          code: error.code,
          status: error.status,
          message: error.message,
          friendlyMessage: getFriendlyErrorMessage(error.code, error.message),
        },
      })
    );
  }
}

// Token storage helpers
export function getAuthToken(): string | null {
  return (
    localStorage.getItem('campusai_auth_token') ||
    sessionStorage.getItem('campusai_auth_token') ||
    localStorage.getItem('auth_token') ||
    sessionStorage.getItem('auth_token')
  );
}

export function setAuthToken(token: string, persist = true) {
  if (persist) {
    localStorage.setItem('campusai_auth_token', token);
    localStorage.setItem('auth_token', token);
  } else {
    sessionStorage.setItem('campusai_auth_token', token);
    sessionStorage.setItem('auth_token', token);
  }
}

export function clearAuthSession() {
  localStorage.removeItem('campusai_auth_token');
  localStorage.removeItem('campusai_auth_user');
  localStorage.removeItem('auth_token');
  sessionStorage.removeItem('campusai_auth_token');
  sessionStorage.removeItem('campusai_auth_user');
  sessionStorage.removeItem('auth_token');

  // Dispatch custom event for app-level session expiration handling
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('campusai:session_expired'));
  }
}

// Base request executor
async function request<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  // Default to JSON if body is string or plain object (not FormData)
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = normalizedEndpoint.startsWith('/api') ? normalizedEndpoint : `/api${normalizedEndpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Handle 401 Unauthorized globally
    if (response.status === 401) {
      clearAuthSession();
      const errData = await response.json().catch(() => ({}));
      const apiErr = new ApiError(
        getFriendlyErrorMessage('UNAUTHORIZED', errData.message),
        'UNAUTHORIZED',
        401
      );
      notifyGlobalError(apiErr);
      throw apiErr;
    }

    // Handle 403 Forbidden globally
    if (response.status === 403) {
      const errData = await response.json().catch(() => ({}));
      const apiErr = new ApiError(
        getFriendlyErrorMessage('FORBIDDEN', errData.message),
        'FORBIDDEN',
        403
      );
      notifyGlobalError(apiErr);
      throw apiErr;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const rawCode = data.error?.code || data.error || (response.status === 404 ? 'NOT_FOUND' : 'INTERNAL_ERROR');
      const errorCode = typeof rawCode === 'string' ? rawCode : 'INTERNAL_ERROR';
      const rawMessage = data.error?.message || data.message;
      const userMessage = getFriendlyErrorMessage(errorCode, rawMessage);
      
      const apiErr = new ApiError(userMessage, errorCode, response.status, data);
      notifyGlobalError(apiErr);
      throw apiErr;
    }

    return data;
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    // Network or uncaught errors
    console.error('API Client Network Error:', error);
    const networkErr = new ApiError(
      getFriendlyErrorMessage('NETWORK_ERROR'),
      'NETWORK_ERROR',
      0,
      error
    );
    notifyGlobalError(networkErr);
    throw networkErr;
  }
}

// Centralized API Client Modules
export const apiClient = {
  // 1. Health Endpoint
  health: {
    check: async () => {
      return request('/api/health');
    },
  },

  // 2. Authentication Module
  auth: {
    getCredentials: async () => {
      return request('/api/auth/credentials');
    },
    login: async (credentials: { email: string; password: string; role?: string }) => {
      return request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
    },
    register: async (userData: {
      name: string;
      email: string;
      password: string;
      confirmPassword?: string;
      department: string;
      year?: string;
      role: 'student' | 'admin';
    }) => {
      return request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
    },
    me: async () => {
      return request('/api/auth/me');
    },
    logout: () => {
      clearAuthSession();
    },
  },

  // 3. Student Chat & Grounded RAG Module
  chat: {
    sendMessage: async (payload: {
      query?: string;
      message?: string;
      file?: File | null;
      conversationId?: string;
      threadId?: string;
      userRole?: string;
    }) => {
      const queryText = payload.query || payload.message || '';
      const targetThreadId = payload.conversationId || payload.threadId || `thread-${Date.now()}`;
      
      if (payload.file) {
        const formData = new FormData();
        formData.append('file', payload.file);
        formData.append('query', queryText);
        formData.append('message', queryText);
        formData.append('conversationId', targetThreadId);
        formData.append('threadId', targetThreadId);
        formData.append('userRole', payload.userRole || 'student');

        return request('/api/chat', {
          method: 'POST',
          body: formData,
        });
      }

      return request('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          query: queryText,
          message: queryText,
          conversationId: targetThreadId,
          threadId: targetThreadId,
          userRole: payload.userRole || 'student',
        }),
      });
    },
    submitFeedback: async (feedback: {
      messageId: string;
      threadId?: string;
      query?: string;
      answerSnippet?: string;
      type: 'helpful' | 'unhelpful';
      reason?: string;
    }) => {
      return request('/api/feedback', {
        method: 'POST',
        body: JSON.stringify(feedback),
      });
    },
  },

  // 4. Conversation Threads Module
  conversations: {
    list: async () => {
      return request('/api/conversations');
    },
    save: async (userId: string, thread: ConversationThread) => {
      return request('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ userId, thread }),
      });
    },
    updateTitle: async (threadId: string, title: string) => {
      return request(`/api/conversations/${threadId}`, {
        method: 'PATCH',
        body: JSON.stringify({ title }),
      });
    },
    delete: async (threadId: string) => {
      return request(`/api/conversations/${threadId}`, {
        method: 'DELETE',
      });
    },
  },

  // 5. Saved Answers Module
  savedAnswers: {
    list: async () => {
      return request('/api/saved-answers');
    },
    save: async (savedItem: Partial<SavedAnswer>) => {
      return request('/api/saved-answers', {
        method: 'POST',
        body: JSON.stringify(savedItem),
      });
    },
    delete: async (id: string) => {
      return request(`/api/saved-answers/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // 6. Knowledge Documents & Vector DB Module
  documents: {
    list: async () => {
      return request<{ documents: CampusDocument[] }>('/api/documents');
    },
    get: async (id: string) => {
      return request(`/api/documents/${id}`);
    },
    upload: async (formData: FormData) => {
      return request('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });
    },
    delete: async (id: string) => {
      return request(`/api/documents/${id}`, {
        method: 'DELETE',
      });
    },
    reprocess: async (id: string) => {
      return request(`/api/documents/${id}/reprocess`, {
        method: 'POST',
      });
    },
    getStats: async () => {
      return request('/api/documents/stats');
    },
    testSearch: async (query: string, topK = 5, minScore = 0.25) => {
      return request('/api/documents/test-search', {
        method: 'POST',
        body: JSON.stringify({ query, topK, minScore }),
      });
    },
  },

  // 7. Admin Dashboard & Management Module
  admin: {
    getDashboard: async () => {
      return request('/api/admin/dashboard');
    },
    getAnalytics: async () => {
      return request('/api/admin/analytics');
    },
    getUsers: async () => {
      return request('/api/admin/users');
    },
    updateUser: async (id: string, updates: { role?: string; status?: string; department?: string }) => {
      return request(`/api/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
    },
  },
};
