// Environment configuration for API endpoints
export const API_CONFIG = {
  // Development
  development: {
    baseURL: 'http://localhost:3001/api',
    timeout: 10000,
  },
  
  // Production
  production: {
    baseURL: 'https://your-production-api.com/api',
    timeout: 15000,
  },
  
  // Staging
  staging: {
    baseURL: 'https://your-staging-api.com/api',
    timeout: 12000,
  }
};

// Get current environment config
const getEnvironment = () => {
  return process.env.NODE_ENV || 'development';
};

export const getCurrentAPIConfig = () => {
  const env = getEnvironment();
  return API_CONFIG[env] || API_CONFIG.development;
};

// Backend API endpoints structure
export const ENDPOINTS = {
  // Authentication
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    VERIFY_EMAIL: '/auth/verify-email',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    PROFILE: '/auth/profile',
  },
  
  // Students
  STUDENTS: {
    LIST: '/students',
    DETAIL: '/students/:id',
    UPDATE: '/students/:id',
    DELETE: '/students/:id',
    EXAMS: '/students/:id/exams',
    RESULTS: '/students/:id/results',
  },
  
  // Exams
  EXAMS: {
    LIST: '/exams',
    CREATE: '/exams',
    DETAIL: '/exams/:id',
    UPDATE: '/exams/:id',
    DELETE: '/exams/:id',
    QUESTIONS: '/exams/:id/questions',
    SUBMIT: '/exams/:id/submit',
    RESULTS: '/exams/:id/results',
  },
  
  // Resources
  RESOURCES: {
    LIST: '/resources',
    CREATE: '/resources',
    DETAIL: '/resources/:id',
    UPDATE: '/resources/:id',
    DELETE: '/resources/:id',
    CHAPTERS: '/resources/chapters',
    UPLOAD: '/resources/upload',
  },
  
  // Blogs/Questions
  BLOGS: {
    LIST: '/blogs',
    CREATE: '/blogs',
    DETAIL: '/blogs/:id',
    UPDATE: '/blogs/:id',
    DELETE: '/blogs/:id',
    COMMENTS: '/blogs/:id/comments',
    MODERATE: '/blogs/moderate',
  },
  
  // Admin
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    ANALYTICS: '/admin/analytics',
    USERS: '/admin/users',
    MODERATE: '/admin/moderate',
  }
};

// Request/Response data structure documentation
export const DATA_STRUCTURES = {
  // User Registration Request
  REGISTER_REQUEST: {
    name: 'string (required)',
    email: 'string (required, valid email)',
    password: 'string (required, min 6 chars)',
    role: 'string (required: "student" | "admin")',
    level: 'string (optional: "ssc" | "hsc" | "admission")', // only for students
    year: 'string (optional)', // only for ssc/hsc students
  },
  
  // User Registration Response
  REGISTER_RESPONSE: {
    success: 'boolean',
    message: 'string',
    user: {
      id: 'string',
      name: 'string',
      email: 'string',
      role: 'string',
      level: 'string?',
      year: 'string?',
      createdAt: 'ISO string',
    },
    accessToken: 'string',
    refreshToken: 'string',
  },
  
  // Login Request
  LOGIN_REQUEST: {
    email: 'string (required)',
    password: 'string (required)',
  },
  
  // Login Response
  LOGIN_RESPONSE: {
    success: 'boolean',
    message: 'string',
    user: {
      id: 'string',
      name: 'string',
      email: 'string',
      role: 'string',
      level: 'string?',
      year: 'string?',
    },
    accessToken: 'string',
    refreshToken: 'string',
  },
  
  // Error Response
  ERROR_RESPONSE: {
    success: 'boolean (false)',
    message: 'string',
    errors: 'array of error objects (optional)',
    code: 'string (error code)',
  }
};