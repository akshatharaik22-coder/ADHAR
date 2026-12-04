// Walks the full voter journey in the UI: home -> Aadhaar -> OTP -> choose candidate -> confirm -> receipt -> results.
// The backend is replaced by a fake fetch, so this test needs no server or database.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

const fakeJwt = () => {
  const payload = Buffer.from(JSON.stringify({ sub: '111122223333', exp: Math.floor(Date.now() / 1000) + 900 })).toString('base64');
  return `header.${payload}.signature`;
};

const json = (status, body) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

beforeEach(() => {
  sessionStorage.clear();
  window.history.pushState({}, '', '/');
  let voted = false;
  global.fetch = jest.fn((url, opts = {}) => {
    if (url.endsWith('/auth/send-otp')) return json(200, { message: 'OTP sent', maskedEmail: 'al***@example.com', expiresInSeconds: 300, resendInSeconds: 30 });
    if (url.endsWith('/auth/verify-otp')) {
      const { otp } = JSON.parse(opts.body);
      return otp === '123456' ? json(200, { token: fakeJwt() }) : json(401, { message: 'Incorrect OTP. 4 attempts left.' });
    }
    if (url.endsWith('/vote/candidates')) return json(200, { candidates: [{ id: 1, name: 'Asha Rao', party: 'Unity' }, { id: 2, name: 'Ravi Kumar', party: 'Progress' }] });
    if (url.endsWith('/vote/cast')) { voted = true; return json(200, { candidate: { name: 'Asha Rao', party: 'Unity' }, castAt: new Date().toISOString() }); }
    if (url.endsWith('/vote/results')) {
      const v = voted ? 1 : 0;
      return json(200, { totalVotes: v, updatedAt: new Date().toISOString(), candidates: [
        { id: 1, name: 'Asha Rao', party: 'Unity', votes: v, percentage: v ? 100 : 0 },
        { id: 2, name: 'Ravi Kumar', party: 'Progress', votes: 0, percentage: 0 } ] });
    }
    return json(404, { message: 'not found' });
  });
});

test('voter can sign in with OTP, vote once and see the results', async () => {
  render(<App />);

  fireEvent.click(screen.getByRole('link', { name: /cast your vote/i }));

  // Aadhaar page: digits are grouped as 4-4-4, and the form refuses to continue without confirmation
  fireEvent.change(screen.getByLabelText(/^aadhaar number$/i), { target: { value: '111122223333' } });
  expect(screen.getByLabelText(/^aadhaar number$/i).value).toBe('1111 2222 3333');
  fireEvent.click(screen.getByRole('button', { name: /send otp/i }));
  expect(await screen.findByText(/confirm that you are the registered voter/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: /send otp/i }));

  // OTP page: wrong code shows the server message, right code continues
  expect(await screen.findByText(/enter the otp/i)).toBeInTheDocument();
  expect(screen.getByText('al***@example.com')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Digit 1'), { target: { value: '000000' } });
  expect(await screen.findByText(/incorrect otp/i)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Digit 1'), { target: { value: '123456' } });

  // Voting page
  expect(await screen.findByText(/choose your candidate/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /review & submit vote/i })).toBeDisabled();
  fireEvent.click(await screen.findByRole('radio', { name: /asha rao/i }));
  fireEvent.click(screen.getByRole('button', { name: /review & submit vote/i }));
  fireEvent.click(await screen.findByRole('button', { name: /confirm vote/i }));

  // Receipt (session is cleared after voting)
  expect(await screen.findByText(/vote recorded/i)).toBeInTheDocument();
  expect(sessionStorage.getItem('avg_token')).toBeNull();

  // Results
  fireEvent.click(screen.getByRole('link', { name: /view live results/i }));
  expect(await screen.findByText(/election results/i)).toBeInTheDocument();
  await waitFor(() => expect(screen.getByText('100%')).toBeInTheDocument());
});

test('voting page is not reachable without logging in', async () => {
  window.history.pushState({}, '', '/vote');
  render(<App />);
  expect(await screen.findByText(/voter login/i)).toBeInTheDocument();
});

test('shows a friendly message when the backend is down', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('network')));
  window.history.pushState({}, '', '/login');
  render(<App />);
  fireEvent.change(screen.getByLabelText(/^aadhaar number$/i), { target: { value: '111122223333' } });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: /send otp/i }));
  expect(await screen.findByText(/cannot reach the server/i)).toBeInTheDocument();
});
