// API Client service for AMSA Timetable System

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

function getHeaders(isMultipart = false) {
  const token = localStorage.getItem('amsa_token');
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

async function handleResponse(res) {
  if (!res.ok) {
    let errorMsg = 'API request failed';
    try {
      const data = await res.json();
      errorMsg = data.message || data.error || JSON.stringify(data);
    } catch {
      errorMsg = await res.text() || res.statusText;
    }
    throw new Error(errorMsg);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Auth
  login: async (username, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await handleResponse(res);
    if (data.token) {
      localStorage.setItem('amsa_token', data.token);
      localStorage.setItem('amsa_user', JSON.stringify(data));
    }
    return data;
  },

  register: async (payload) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await handleResponse(res);
    if (data.token) {
      localStorage.setItem('amsa_token', data.token);
      localStorage.setItem('amsa_user', JSON.stringify(data));
    }
    return data;
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('amsa_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  logout: () => {
    localStorage.removeItem('amsa_token');
    localStorage.removeItem('amsa_user');
  },

  // Master Data: Rooms
  getRooms: () => fetch(`${API_BASE}/master/rooms`, { headers: getHeaders() }).then(handleResponse),
  createRoom: (room) => fetch(`${API_BASE}/master/rooms`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(room) }).then(handleResponse),
  updateRoom: (id, room) => fetch(`${API_BASE}/master/rooms/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(room) }).then(handleResponse),
  deleteRoom: (id) => fetch(`${API_BASE}/master/rooms/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // Master Data: Labs
  getLabs: () => fetch(`${API_BASE}/master/labs`, { headers: getHeaders() }).then(handleResponse),
  createLab: (lab) => fetch(`${API_BASE}/master/labs`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(lab) }).then(handleResponse),
  updateLab: (id, lab) => fetch(`${API_BASE}/master/labs/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(lab) }).then(handleResponse),
  deleteLab: (id) => fetch(`${API_BASE}/master/labs/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // Master Data: Batches
  getBatches: () => fetch(`${API_BASE}/master/batches`, { headers: getHeaders() }).then(handleResponse),
  createBatch: (batch) => fetch(`${API_BASE}/master/batches`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(batch) }).then(handleResponse),
  updateBatch: (id, batch) => fetch(`${API_BASE}/master/batches/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(batch) }).then(handleResponse),
  deleteBatch: (id) => fetch(`${API_BASE}/master/batches/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // Master Data: Subjects
  getSubjects: () => fetch(`${API_BASE}/master/subjects`, { headers: getHeaders() }).then(handleResponse),
  createSubject: (subject) => fetch(`${API_BASE}/master/subjects`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(subject) }).then(handleResponse),
  updateSubject: (id, subject) => fetch(`${API_BASE}/master/subjects/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(subject) }).then(handleResponse),
  deleteSubject: (id) => fetch(`${API_BASE}/master/subjects/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // Master Data: Periods
  getPeriods: () => fetch(`${API_BASE}/master/periods`, { headers: getHeaders() }).then(handleResponse),
  createPeriod: (period) => fetch(`${API_BASE}/master/periods`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(period) }).then(handleResponse),

  // Master Data: Allocations
  getAllocations: () => fetch(`${API_BASE}/master/allocations`, { headers: getHeaders() }).then(handleResponse),
  saveAllocation: (allocation) => fetch(`${API_BASE}/master/allocations`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(allocation) }).then(handleResponse),
  deleteAllocation: (id) => fetch(`${API_BASE}/master/allocations/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // Faculty Management & Preferences
  getFaculty: () => fetch(`${API_BASE}/faculty`, { headers: getHeaders() }).then(handleResponse),
  getTeachingFaculty: () => fetch(`${API_BASE}/faculty/teaching`, { headers: getHeaders() }).then(handleResponse),
  createFaculty: (user) => fetch(`${API_BASE}/faculty`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(user) }).then(handleResponse),
  deleteFaculty: (id) => fetch(`${API_BASE}/faculty/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),
  getAllFacultyMappings: () => fetch(`${API_BASE}/faculty/mappings`, { headers: getHeaders() }).then(handleResponse),
  getFacultyMappings: (facultyId) => fetch(`${API_BASE}/faculty/${facultyId}/subjects`, { headers: getHeaders() }).then(handleResponse),
  saveFacultyMapping: (mapping) => fetch(`${API_BASE}/faculty/mapping`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(mapping) }).then(handleResponse),
  deleteFacultyMapping: (id) => fetch(`${API_BASE}/faculty/mapping/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // Timetable Operations
  generateTimetable: (params = {}) => fetch(`${API_BASE}/timetable/generate`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(params)
  }).then(handleResponse),

  getTimetableGrid: (scopeType = 'ALL', scopeId = 1) => fetch(`${API_BASE}/timetable/grid?scopeType=${scopeType}&scopeId=${scopeId}`, {
    headers: getHeaders()
  }).then(handleResponse),

  getTimetableSlots: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.batchId) params.append('batchId', filters.batchId);
    if (filters.facultyId) params.append('facultyId', filters.facultyId);
    if (filters.roomId) params.append('roomId', filters.roomId);
    if (filters.labId) params.append('labId', filters.labId);
    if (filters.dayOfWeek) params.append('dayOfWeek', filters.dayOfWeek);
    return fetch(`${API_BASE}/timetable/slots?${params.toString()}`, { headers: getHeaders() }).then(handleResponse);
  },

  adjustSlot: (payload) => fetch(`${API_BASE}/timetable/adjust`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload)
  }).then(handleResponse),

  resetTimetable: () => fetch(`${API_BASE}/timetable/reset`, { method: 'POST', headers: getHeaders() }).then(handleResponse),

  // Offline AI/ML Chatbot
  queryChatbot: (query) => fetch(`${API_BASE}/chatbot/query`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ query })
  }).then(handleResponse),

  runChatbotEvaluation: () => fetch(`${API_BASE}/chatbot/test-suite`, { headers: getHeaders() }).then(handleResponse),

  // CSV Hub
  exportTimetableCsvUrl: `${API_BASE}/csv/export/timetable`,

  importRoomsCsv: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return fetch(`${API_BASE}/csv/import/rooms`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData
    }).then(handleResponse);
  },

  importSubjectsCsv: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return fetch(`${API_BASE}/csv/import/subjects`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData
    }).then(handleResponse);
  },

  // Market Research & Sales Pitch
  getMarketResearch: () => fetch(`${API_BASE}/analytics/research`).then(handleResponse),

  // Audit Logs
  getAuditLogs: () => fetch(`${API_BASE}/audit`, { headers: getHeaders() }).then(handleResponse),
};
