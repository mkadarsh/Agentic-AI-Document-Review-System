import axios from 'axios';
import type { AuthToken, Document, AdminStats } from '../types';

const api = axios.create({
  baseURL: '/',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function register(name: string, email: string, password: string): Promise<AuthToken> {
  const res = await api.post<AuthToken>('/api/auth/register', { name, email, password });
  return res.data;
}

export async function login(email: string, password: string): Promise<AuthToken> {
  const res = await api.post<AuthToken>('/api/auth/login', { email, password });
  return res.data;
}

export async function generateDocument(
  title: string,
  type: string,
  input_notes: string
): Promise<{ document: Document; message: string }> {
  const res = await api.post<{ document: Document; message: string }>('/api/document/generate', {
    title,
    type,
    input_notes,
  });
  return res.data;
}

export async function getHistory(): Promise<Document[]> {
  const res = await api.get<Document[]>('/api/document/history');
  return res.data;
}

export async function getDocument(id: number | string): Promise<Document> {
  const res = await api.get<Document>(`/api/document/${id}`);
  return res.data;
}

export async function deleteDocument(id: number | string): Promise<void> {
  await api.delete(`/api/document/${id}`);
}

export async function getAdminStats(): Promise<AdminStats> {
  const res = await api.get<AdminStats>('/api/admin/stats');
  return res.data;
}
