// Coaching plans, subscriptions and messages (Django apps coaching and messaging).
import { api } from './client.js';

export const professionalProfile = (id) => api(`/coaching/professionals/${encodeURIComponent(id)}/`);
export const listProfessionals = () => api('/professionals/');

export const myPlans = () => api('/coaching/plans/');
export const createPlan = (plan) => api('/coaching/plans/', { method: 'POST', body: plan });
export const updatePlan = (id, plan) => api(`/coaching/plans/${id}/`, { method: 'PATCH', body: plan });
export const deletePlan = (id) => api(`/coaching/plans/${id}/`, { method: 'DELETE' });
export const mySubscribers = () => api('/coaching/subscribers/');

export const mySubscriptions = () => api('/coaching/subscriptions/');
export const subscribe = (plan, goal = '', note = '') => api('/coaching/subscriptions/', { method: 'POST', body: { plan, goal, note } });
export const setSubscriptionStatus = (id, status) => api(`/coaching/subscriptions/${id}/`, { method: 'PATCH', body: { status } });

export const listThreads = () => api('/messages/threads/');
export const openThread = (userId) => api('/messages/threads/', { method: 'POST', body: { user: Number(userId) } });
export const threadMessages = (id, after = 0) => api(`/messages/threads/${id}/messages/?after=${after}`);
export function sendMessage(id, text, file) {
  if (!file) return api(`/messages/threads/${id}/messages/`, { method: 'POST', body: { text } });
  const form = new FormData();
  form.append('text', text);
  form.append('attachment', file);
  return api(`/messages/threads/${id}/messages/`, { method: 'POST', body: form });
}
