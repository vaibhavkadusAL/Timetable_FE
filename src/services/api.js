// Secure API Client service for AMSA Timetable System

const RAW_API_BASE = (import.meta.env.VITE_API_BASE || 'http://localhost:8080/api').trim().replace(/\/+$/, '');
const API_BASE = RAW_API_BASE.endsWith('/api') ? RAW_API_BASE : `${RAW_API_BASE}/api`;
const SESSION_TOKEN_KEY = 'amsa_session_token';

let inMemoryToken = null;
let refreshPromise = null;

// Clean up any legacy persistent localStorage credentials from older versions
try {
  localStorage.removeItem('amsa_token');
  localStorage.removeItem('amsa_user');
} catch {
  // Ignore storage restrictions
}

function getAccessToken() {
  if (inMemoryToken) return inMemoryToken;
  try {
    const stored = sessionStorage.getItem(SESSION_TOKEN_KEY);
    if (stored) {
      inMemoryToken = stored;
      return stored;
    }
  } catch {
    // Ignore storage restrictions
  }
  return null;
}

function setAccessToken(token) {
  inMemoryToken = token || null;
  try {
    if (token) {
      sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } catch {
    // Ignore storage restrictions
  }
}

function getHeaders(isMultipart = false) {
  const token = getAccessToken();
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
    let errorMsg = 'Request failed';
    try {
      const data = await res.json();
      errorMsg = data.message || data.error || 'Request failed';
    } catch {
      errorMsg = res.statusText || 'Request failed';
    }
    throw new Error(errorMsg);
  }
  if (res.status === 204) return null;
  return res.json();
}

async function tryRefreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        credentials: 'include'
      });
      if (!res.ok) {
        setAccessToken(null);
        return null;
      }
      const data = await res.json();
      if (data?.token) {
        setAccessToken(data.token);
        return data;
      }
      setAccessToken(null);
      return null;
    } catch {
      setAccessToken(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

async function authFetch(url, options = {}) {
  const isMultipart = Boolean(options.isMultipart);
  const { isMultipart: _ignored, headers: extraHeaders, ...restOptions } = options;
  const doFetch = () =>
    fetch(url, {
      ...restOptions,
      credentials: 'include',
      headers: {
        ...getHeaders(isMultipart),
        ...(extraHeaders || {})
      }
    });

  let res = await doFetch();
  if (res.status === 401 && getAccessToken()) {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed?.token) {
      res = await doFetch();
    }
  }
  return res;
}

async function authJson(url, options = {}) {
  const res = await authFetch(url, options);
  return handleResponse(res);
}

export const api = {
  // Auth
  login: async (username, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await handleResponse(res);
    if (data?.token) {
      setAccessToken(data.token);
    }
    return data;
  },

  loginHod: async (username, password) => {
    const res = await fetch(`${API_BASE}/auth/login/hod`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await handleResponse(res);
    if (data?.token) {
      setAccessToken(data.token);
    }
    return data;
  },

  loginTeacher: async (username, password) => {
    const res = await fetch(`${API_BASE}/auth/login/teacher`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await handleResponse(res);
    if (data?.token) {
      setAccessToken(data.token);
    }
    return data;
  },

  register: (payload) => authJson(`${API_BASE}/auth/register`, {
    method: 'POST',
    body: JSON.stringify(payload)
  }),

  getMe: () => authJson(`${API_BASE}/auth/me`),

  restoreSession: async () => {
    const existingToken = getAccessToken();
    if (existingToken) {
      try {
        return await authJson(`${API_BASE}/auth/me`);
      } catch {
        setAccessToken(null);
      }
    }
    const refreshed = await tryRefreshAccessToken();
    return refreshed || null;
  },

  changePassword: async (currentPassword, newPassword) => {
    const res = await authJson(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    });
    setAccessToken(null);
    return res;
  },

  logout: async () => {
    const token = getAccessToken();
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    } catch {
      // Clear local session state even if network call fails
    } finally {
      setAccessToken(null);
      try {
        localStorage.removeItem('amsa_token');
        localStorage.removeItem('amsa_user');
      } catch {
        // Ignore storage restrictions
      }
    }
  },

  // Teacher Owner APIs (/api/teacher/me/**)
  getTeacherProfile: () => authJson(`${API_BASE}/teacher/me/profile`),
  getTeacherSchedule: () => authJson(`${API_BASE}/teacher/me/schedule`),
  getTeacherSubjects: () => authJson(`${API_BASE}/teacher/me/subjects`),
  getTeacherWorkload: () => authJson(`${API_BASE}/teacher/me/workload`),
  getTeacherTodayClasses: () => authJson(`${API_BASE}/teacher/me/today-classes`),
  updateTeacherPreferences: (preferences) => authJson(`${API_BASE}/teacher/me/preferences`, {
    method: 'POST',
    body: JSON.stringify(preferences)
  }),

  // Public / Student Timetable APIs (/api/public/**)
  getPublicAcademicStructure: () => fetch(`${API_BASE}/public/structure`).then(handleResponse),
  getPublicBatchTimetable: (batchId) => fetch(`${API_BASE}/public/batch/${encodeURIComponent(batchId)}`).then(handleResponse),
  getPublicRoomTimetable: (roomNumber) => fetch(`${API_BASE}/public/room/${encodeURIComponent(roomNumber)}`).then(handleResponse),
  getPublicGrid: (scopeType = 'BATCH', scopeId = 1) => fetch(`${API_BASE}/public/grid?scopeType=${encodeURIComponent(scopeType)}&scopeId=${encodeURIComponent(scopeId)}`).then(handleResponse),

  // Academic Setup APIs (/api/academic/**)
  getAcademicYears: () => authJson(`${API_BASE}/academic/years`),
  createAcademicYear: (year) => authJson(`${API_BASE}/academic/years`, { method: 'POST', body: JSON.stringify(year) }),
  setCurrentAcademicYear: (id) => authJson(`${API_BASE}/academic/years/${id}/set-current`, { method: 'PUT' }),
  deleteAcademicYear: (id) => authJson(`${API_BASE}/academic/years/${id}`, { method: 'DELETE' }),

  getDepartments: () => authJson(`${API_BASE}/academic/departments`),
  createDepartment: (dept) => authJson(`${API_BASE}/academic/departments`, { method: 'POST', body: JSON.stringify(dept) }),
  updateDepartment: (id, dept) => authJson(`${API_BASE}/academic/departments/${id}`, { method: 'PUT', body: JSON.stringify(dept) }),
  deleteDepartment: (id) => authJson(`${API_BASE}/academic/departments/${id}`, { method: 'DELETE' }),

  // Reports APIs (/api/reports/**)
  getDashboardStats: () => authJson(`${API_BASE}/reports/dashboard-stats`),
  getFacultyWorkloadReport: (params = {}) => {
    const q = new URLSearchParams();
    if (params.department) q.append('department', params.department);
    if (params.academicYear) q.append('academicYear', params.academicYear);
    return authJson(`${API_BASE}/reports/faculty-workload?${q.toString()}`);
  },
  getRoomUtilizationReport: (params = {}) => {
    const q = new URLSearchParams();
    if (params.dayOfWeek) q.append('dayOfWeek', params.dayOfWeek);
    if (params.periodIndex) q.append('periodIndex', params.periodIndex);
    return authJson(`${API_BASE}/reports/room-utilization?${q.toString()}`);
  },

  // Application Backup & Restore (/api/backup/**)
  exportBackup: () => authJson(`${API_BASE}/backup/export`),
  restoreBackup: (backupData) => authJson(`${API_BASE}/backup/restore`, {
    method: 'POST',
    body: JSON.stringify(backupData)
  }),

  // Notifications (/api/notifications/**)
  getMyNotifications: () => authJson(`${API_BASE}/notifications/my`),
  markNotificationAsRead: (id) => authJson(`${API_BASE}/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsAsRead: () => authJson(`${API_BASE}/notifications/read-all`, { method: 'PUT' }),

  // Master Data: Rooms
  getRooms: () => authJson(`${API_BASE}/master/rooms`),
  createRoom: (room) => authJson(`${API_BASE}/master/rooms`, { method: 'POST', body: JSON.stringify(room) }),
  updateRoom: (id, room) => authJson(`${API_BASE}/master/rooms/${id}`, { method: 'PUT', body: JSON.stringify(room) }),
  deleteRoom: (id) => authJson(`${API_BASE}/master/rooms/${id}`, { method: 'DELETE' }),

  // Master Data: Labs
  getLabs: () => authJson(`${API_BASE}/master/labs`),
  createLab: (lab) => authJson(`${API_BASE}/master/labs`, { method: 'POST', body: JSON.stringify(lab) }),
  updateLab: (id, lab) => authJson(`${API_BASE}/master/labs/${id}`, { method: 'PUT', body: JSON.stringify(lab) }),
  deleteLab: (id) => authJson(`${API_BASE}/master/labs/${id}`, { method: 'DELETE' }),

  // Master Data: Batches
  getBatches: () => authJson(`${API_BASE}/master/batches`),
  createBatch: (batch) => authJson(`${API_BASE}/master/batches`, { method: 'POST', body: JSON.stringify(batch) }),
  updateBatch: (id, batch) => authJson(`${API_BASE}/master/batches/${id}`, { method: 'PUT', body: JSON.stringify(batch) }),
  deleteBatch: (id) => authJson(`${API_BASE}/master/batches/${id}`, { method: 'DELETE' }),

  // Master Data: Subjects
  getSubjects: () => authJson(`${API_BASE}/master/subjects`),
  createSubject: (subject) => authJson(`${API_BASE}/master/subjects`, { method: 'POST', body: JSON.stringify(subject) }),
  updateSubject: (id, subject) => authJson(`${API_BASE}/master/subjects/${id}`, { method: 'PUT', body: JSON.stringify(subject) }),
  deleteSubject: (id) => authJson(`${API_BASE}/master/subjects/${id}`, { method: 'DELETE' }),

  // Master Data: Periods
  getPeriods: () => authJson(`${API_BASE}/master/periods`),
  createPeriod: (period) => authJson(`${API_BASE}/master/periods`, { method: 'POST', body: JSON.stringify(period) }),

  // Master Data: Allocations
  getAllocations: () => authJson(`${API_BASE}/master/allocations`),
  saveAllocation: (allocation) => authJson(`${API_BASE}/master/allocations`, { method: 'POST', body: JSON.stringify(allocation) }),
  deleteAllocation: (id) => authJson(`${API_BASE}/master/allocations/${id}`, { method: 'DELETE' }),

  // Faculty Management & Preferences
  getFaculty: () => authJson(`${API_BASE}/faculty`),
  getTeachingFaculty: () => authJson(`${API_BASE}/faculty/teaching`),
  createFaculty: (user) => authJson(`${API_BASE}/faculty`, { method: 'POST', body: JSON.stringify(user) }),
  deleteFaculty: (id) => authJson(`${API_BASE}/faculty/${id}`, { method: 'DELETE' }),
  getAllFacultyMappings: () => authJson(`${API_BASE}/faculty/mappings`),
  getFacultyMappings: (facultyId) => authJson(`${API_BASE}/faculty/${facultyId}/subjects`),
  saveFacultyMapping: (mapping) => authJson(`${API_BASE}/faculty/mapping`, { method: 'POST', body: JSON.stringify(mapping) }),
  deleteFacultyMapping: (id) => authJson(`${API_BASE}/faculty/mapping/${id}`, { method: 'DELETE' }),

  // Timetable Operations
  generateTimetable: (params = {}) => authJson(`${API_BASE}/timetable/generate`, {
    method: 'POST',
    body: JSON.stringify(params)
  }),

  getTimetableGrid: (scopeType = 'ALL', scopeId = 1) => authJson(
    `${API_BASE}/timetable/grid?scopeType=${encodeURIComponent(scopeType)}&scopeId=${encodeURIComponent(scopeId)}`
  ),

  getTimetableSlots: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.batchId) params.append('batchId', filters.batchId);
    if (filters.facultyId) params.append('facultyId', filters.facultyId);
    if (filters.roomId) params.append('roomId', filters.roomId);
    if (filters.labId) params.append('labId', filters.labId);
    if (filters.dayOfWeek) params.append('dayOfWeek', filters.dayOfWeek);
    return authJson(`${API_BASE}/timetable/slots?${params.toString()}`);
  },

  adjustSlot: (payload) => authJson(`${API_BASE}/timetable/adjust`, {
    method: 'POST',
    body: JSON.stringify(payload)
  }),

  resetTimetable: () => authJson(`${API_BASE}/timetable/reset`, { method: 'POST' }),

  // TARA: Offline AI/ML Academic Assistant
  queryChatbot: (query, sessionId) => authJson(`${API_BASE}/chatbot/query`, {
    method: 'POST',
    body: JSON.stringify({ query, sessionId })
  }),

  submitChatbotFeedback: (feedbackData) => authJson(`${API_BASE}/chatbot/feedback`, {
    method: 'POST',
    body: JSON.stringify(feedbackData)
  }),

  getChatbotFeedback: () => authJson(`${API_BASE}/chatbot/feedback`),

  approveChatbotFeedback: (id, payload = {}) => authJson(`${API_BASE}/chatbot/feedback/${id}/approve`, {
    method: 'POST',
    body: JSON.stringify(payload)
  }),

  getChatbotTrainingMetrics: () => authJson(`${API_BASE}/chatbot/training-metrics`),

  runChatbotEvaluation: () => authJson(`${API_BASE}/chatbot/test-suite`),

  // CSV Hub (Authenticated Blob downloads & validated uploads)
  downloadCsvExport: async (exportType) => {
    const allowed = ['timetable', 'rooms', 'labs', 'batches', 'subjects', 'faculty'];
    if (!allowed.includes(exportType)) {
      throw new Error('Unsupported CSV export type.');
    }
    const res = await authFetch(`${API_BASE}/csv/export/${encodeURIComponent(exportType)}`, { method: 'GET' });
    if (!res.ok) {
      throw new Error('Failed to export CSV data.');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amsa_${exportType}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  previewCsv: (entityType, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return authJson(`${API_BASE}/csv/preview?entityType=${encodeURIComponent(entityType)}`, {
      method: 'POST',
      isMultipart: true,
      body: formData
    });
  },

  commitCsv: (entityType, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return authJson(`${API_BASE}/csv/commit?entityType=${encodeURIComponent(entityType)}`, {
      method: 'POST',
      isMultipart: true,
      body: formData
    });
  },

  // Market Research & Sales Pitch
  getMarketResearch: () => authJson(`${API_BASE}/analytics/research`),

  // Audit Logs
  getAuditLogs: () => authJson(`${API_BASE}/audit`)
};
