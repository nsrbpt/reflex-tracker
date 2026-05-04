const API_URL = 'http://localhost:5000/api';

const getAuthHeaders = (token) => {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export const api = {
  async getHabits(token) {
    const res = await fetch(`${API_URL}/habits`, { headers: getAuthHeaders(token) });
    if (!res.ok) throw new Error('Failed to fetch habits');
    return res.json();
  },

  async createHabit(token, habitData) {
    const res = await fetch(`${API_URL}/habits`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(habitData)
    });
    if (!res.ok) throw new Error('Failed to create habit');
    return res.json();
  },

  async deleteHabit(token, id) {
    const res = await fetch(`${API_URL}/habits/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to delete habit');
    return res.json();
  },

  async getCompletions(token) {
    const res = await fetch(`${API_URL}/habits/completions`, { headers: getAuthHeaders(token) });
    if (!res.ok) throw new Error('Failed to fetch completions');
    return res.json();
  },

  async toggleCompletion(token, habit_id, date, completed) {
    const res = await fetch(`${API_URL}/habits/completions/toggle`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify({ habit_id, date, completed })
    });
    if (!res.ok) throw new Error('Failed to toggle completion');
    return res.json();
  }
};
