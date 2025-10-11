// API endpoints for authentication
import { getCurrentAPIConfig, ENDPOINTS } from '../config/api.js';

const { baseURL, timeout } = getCurrentAPIConfig();

// API utility function
const apiCall = async (endpoint, options = {}) => {
  const url = `${baseURL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    timeout,
    ...options,
  };

  // Add auth token if available
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};

// Authentication API endpoints
export const authAPI = {
  // Register new user
  register: async (userData) => {
    return await apiCall(ENDPOINTS.AUTH.REGISTER, {
      method: 'POST',
      body: JSON.stringify({
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role,
        level: userData.level, // ssc, hsc, admission
        year: userData.year,   // academic year for ssc/hsc
      }),
    });
  },

  // Login user
  login: async (credentials) => {
    return await apiCall(ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    });
  },

  // Logout user
  logout: async () => {
    return await apiCall(ENDPOINTS.AUTH.LOGOUT, {
      method: 'POST',
    });
  },

  // Refresh token
  refreshToken: async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    return await apiCall(ENDPOINTS.AUTH.REFRESH, {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  },

  // Verify email
  verifyEmail: async (token) => {
    return await apiCall(ENDPOINTS.AUTH.VERIFY_EMAIL, {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  // Forgot password
  forgotPassword: async (email) => {
    return await apiCall(ENDPOINTS.AUTH.FORGOT_PASSWORD, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  // Reset password
  resetPassword: async (token, newPassword) => {
    return await apiCall(ENDPOINTS.AUTH.RESET_PASSWORD, {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  },

  // Get current user profile
  getProfile: async () => {
    return await apiCall(ENDPOINTS.AUTH.PROFILE);
  },

  // Update user profile
  updateProfile: async (profileData) => {
    return await apiCall(ENDPOINTS.AUTH.PROFILE, {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },
};

// Token management utilities
export const tokenManager = {
  setTokens: (accessToken, refreshToken) => {
    localStorage.setItem('authToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  },

  getAccessToken: () => {
    return localStorage.getItem('authToken');
  },

  getRefreshToken: () => {
    return localStorage.getItem('refreshToken');
  },

  clearTokens: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },

  isTokenExpired: (token) => {
    if (!token) return true;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  },
};