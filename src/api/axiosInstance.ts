import axios, { AxiosError } from 'axios';

export interface ApiErrorPayload {
  message: string;
  status?: number;
  code?: string;
}

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('branchops_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; code?: string }>) => {
    const normalizedError: ApiErrorPayload = {
      message:
        error.response?.data?.message ||
        error.message ||
        'Unexpected network error occurred',
      status: error.response?.status,
      code: error.code,
    };

    return Promise.reject(normalizedError);
  }
);