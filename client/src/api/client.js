// Every call to the backend goes through here.
const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

export class ApiError extends Error {
  constructor(message, status, data = {}) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError('Cannot reach the server. Check that the backend is running.', 0);
  }

  let data = {};
  try {
    data = await res.json();
  } catch (e) {
    data = {};
  }

  if (!res.ok) throw new ApiError(data.message || 'Something went wrong. Please try again.', res.status, data);
  return data;
}

export const api = {
  sendOtp: (aadhaar) => request('/auth/send-otp', { method: 'POST', body: { aadhaar } }),
  verifyOtp: (aadhaar, otp) => request('/auth/verify-otp', { method: 'POST', body: { aadhaar, otp } }),
  getCandidates: (token) => request('/vote/candidates', { token }),
  castVote: (candidateId, token) => request('/vote/cast', { method: 'POST', body: { candidateId }, token }),
  getResults: () => request('/vote/results'),
};
