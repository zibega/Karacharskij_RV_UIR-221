import axios from 'axios';

/**
 * Создаем экземпляр Axios с базовым URL.
 * Благодаря настройке прокси в vite.config.js, префикс /api 
 * автоматически перенаправляет запросы на бэкенд (localhost:5000).
 */
const API = axios.create({
  baseURL: '/api',
});

/**
 * Вспомогательная функция для получения заголовков авторизации.
 * Извлекает base64 строку из localStorage, которая сохраняется при логине.
 */
const getAuthHeaders = () => {
  const credentials = localStorage.getItem('acs_auth');
  return credentials ? { Authorization: `Basic ${credentials}` } : {};
};

/**
 * Публичные методы API (доступны всем пользователям)
 */
export const equipmentApi = {
  // Получение справочников
  getCategories: () => API.get('/categories'),
  getManufacturers: () => API.get('/manufacturers'),
  getProfiles: () => API.get('/profiles'),
  
  // Поиск и получение деталей
  getEquipment: (params) => API.get('/equipment', { params }),
  getById: (id) => API.get(`/equipment/${id}`),
  
  // Расчет и подбор проектов на сервере
  calculateProject: (wizardData) => API.post('/calculate-project', wizardData),
  
  // Авторизация
  login: (credentials) => API.post('/admin/login', credentials),
};

/**
 * Административные методы API (требуют авторизации)
 */
export const adminApi = {
  // Управление оборудованием (Equipment)
  createEquipment: (data) => 
    API.post('/admin/equipment', data, { headers: getAuthHeaders() }),
  updateEquipment: (id, data) => 
    API.put(`/admin/equipment/${id}`, data, { headers: getAuthHeaders() }),
  deleteEquipment: (id) => 
    API.delete(`/admin/equipment/${id}`, { headers: getAuthHeaders() }),
  
  // Управление производителями (Manufacturers)
  createManufacturer: (data) => 
    API.post('/admin/manufacturers', data, { headers: getAuthHeaders() }),
  updateManufacturer: (id, data) => 
    API.put(`/admin/manufacturers/${id}`, data, { headers: getAuthHeaders() }),
  deleteManufacturer: (id) => 
    API.delete(`/admin/manufacturers/${id}`, { headers: getAuthHeaders() }),

  // Управление категориями (Categories)
  createCategory: (data) => 
    API.post('/admin/categories', data, { headers: getAuthHeaders() }),
  updateCategory: (id, data) => 
    API.put(`/admin/categories/${id}`, data, { headers: getAuthHeaders() }),
  deleteCategory: (id) => 
    API.delete(`/admin/categories/${id}`, { headers: getAuthHeaders() }),

  // Управление профилями весовых коэффициентов (Criteria Profiles)
  createProfile: (data) => 
    API.post('/admin/profiles', data, { headers: getAuthHeaders() }),
  updateProfile: (id, data) => 
    API.put(`/admin/profiles/${id}`, data, { headers: getAuthHeaders() }),
  deleteProfile: (id) => 
    API.delete(`/admin/profiles/${id}`, { headers: getAuthHeaders() }),

  // Управление экспертными баллами характеристик (Specification Scores)
  getScores: () => 
    API.get('/admin/scores', { headers: getAuthHeaders() }),
  updateScore: (id, data) => 
    API.put(`/admin/scores/${id}`, data, { headers: getAuthHeaders() }),
};