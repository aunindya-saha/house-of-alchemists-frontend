// API endpoints for Resources management
import { getCurrentAPIConfig, ENDPOINTS } from '../config/api.js';

const { baseURL } = getCurrentAPIConfig();

// API utility function
const apiCall = async (endpoint, options = {}) => {
  const url = `${baseURL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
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
    console.error('Resources API call failed:', error);
    throw error;
  }
};

// Resources API endpoints
export const resourcesAPI = {
  // Get all resources with filters
  getResources: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    
    const queryString = params.toString();
    const endpoint = queryString ? `${ENDPOINTS.RESOURCES.LIST}?${queryString}` : ENDPOINTS.RESOURCES.LIST;
    
    return await apiCall(endpoint);
  },

  // Create new resource
  createResource: async (resourceData) => {
    return await apiCall(ENDPOINTS.RESOURCES.CREATE, {
      method: 'POST',
      body: JSON.stringify(resourceData),
    });
  },

  // Get single resource
  getResource: async (id) => {
    const endpoint = ENDPOINTS.RESOURCES.DETAIL.replace(':id', id);
    return await apiCall(endpoint);
  },

  // Update resource
  updateResource: async (id, resourceData) => {
    const endpoint = ENDPOINTS.RESOURCES.UPDATE.replace(':id', id);
    return await apiCall(endpoint, {
      method: 'PUT',
      body: JSON.stringify(resourceData),
    });
  },

  // Delete resource
  deleteResource: async (id) => {
    const endpoint = ENDPOINTS.RESOURCES.DELETE.replace(':id', id);
    return await apiCall(endpoint, {
      method: 'DELETE',
    });
  },

  // Get chapters
  getChapters: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    
    const queryString = params.toString();
    const endpoint = queryString ? `${ENDPOINTS.RESOURCES.CHAPTERS}?${queryString}` : ENDPOINTS.RESOURCES.CHAPTERS;
    
    return await apiCall(endpoint);
  },

  // Create new chapter
  createChapter: async (chapterData) => {
    return await apiCall(ENDPOINTS.RESOURCES.CHAPTERS, {
      method: 'POST',
      body: JSON.stringify(chapterData),
    });
  },

  // Upload file (for PDF resources)
  uploadFile: async (file, metadata = {}) => {
    const formData = new FormData();
    formData.append('file', file);
    Object.entries(metadata).forEach(([key, value]) => {
      formData.append(key, value);
    });

    const token = localStorage.getItem('authToken');
    return await fetch(`${baseURL}${ENDPOINTS.RESOURCES.UPLOAD}`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Upload failed');
      }
      return data;
    });
  },
};

// Subjects API endpoints
export const subjectsAPI = {
  // Get subjects by level
  getSubjects: async (level) => {
    const params = new URLSearchParams({ level });
    return await apiCall(`/subjects?${params.toString()}`);
  },

  // Create new subject
  createSubject: async (subjectData) => {
    return await apiCall('/subjects', {
      method: 'POST',
      body: JSON.stringify(subjectData),
    });
  },

  // Update subject
  updateSubject: async (id, subjectData) => {
    return await apiCall(`/subjects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(subjectData),
    });
  },

  // Delete subject
  deleteSubject: async (id) => {
    return await apiCall(`/subjects/${id}`, {
      method: 'DELETE',
    });
  },
};

// Chapters API endpoints  
export const chaptersAPI = {
  // Get chapters with filters
  getChapters: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    
    const queryString = params.toString();
    const endpoint = queryString ? `/chapters?${queryString}` : '/chapters';
    
    return await apiCall(endpoint);
  },

  // Create new chapter
  createChapter: async (chapterData) => {
    return await apiCall('/chapters', {
      method: 'POST',
      body: JSON.stringify(chapterData),
    });
  },

  // Update chapter
  updateChapter: async (id, chapterData) => {
    return await apiCall(`/chapters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(chapterData),
    });
  },

  // Delete chapter
  deleteChapter: async (id) => {
    return await apiCall(`/chapters/${id}`, {
      method: 'DELETE',
    });
  },
};