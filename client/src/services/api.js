const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  login: (username) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username }),
    }),

  getSeats: () => request('/seats'),

  holdSeat: (seatNumber, username) =>
    request(`/seats/${seatNumber}/hold`, {
      method: 'PATCH',
      body: JSON.stringify({ username }),
    }),

  releaseSeat: (seatNumber, username) =>
    request(`/seats/${seatNumber}/release`, {
      method: 'PATCH',
      body: JSON.stringify({ username }),
    }),

  resetTheatre: () =>
    request('/seats/reset', {
      method: 'POST',
    }),

  getBookings: (username) =>
    request(`/bookings${username ? `?username=${encodeURIComponent(username)}` : ''}`),

  confirmBooking: (username, seatNumbers) =>
    request('/bookings', {
      method: 'POST',
      body: JSON.stringify({ username, seatNumbers }),
    }),

  cancelBooking: (bookingId) =>
    request(`/bookings/${bookingId}`, {
      method: 'DELETE',
    }),
};
