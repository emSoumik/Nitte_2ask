import { render, screen } from '@testing-library/react';
import App from './App';

test('renders 2ASK Ledger shell', () => {
  render(<App />);
  expect(screen.getByText(/2ASK Ledger/i)).toBeInTheDocument();
});
