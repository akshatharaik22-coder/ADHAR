import { render, screen } from '@testing-library/react';
import App from './App';

test('home page shows the product name and the vote button', () => {
  render(<App />);
  expect(screen.getAllByText('AadhaarVoteGuard').length).toBeGreaterThan(0);
  expect(screen.getByRole('link', { name: /cast your vote/i })).toBeInTheDocument();
});
