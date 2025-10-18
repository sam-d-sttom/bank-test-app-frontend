import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import Dashboard from '../pages/Dashboard';

vi.mock('../api/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  }
}));

import { api } from '../api/api';

test('filters list by type and updates rows', async () => {
  // Mock wallet API call
  api.get.mockResolvedValueOnce({
    data: {
      id: 1,
      balance: 10000
    }
  });

  // Mock initial transactions data with both types
  api.get.mockResolvedValueOnce({
    data: {
      data: [
        { id: 1, reference: 'R1', type: 'credit', amount: 100, created_at: new Date().toISOString() },
        { id: 2, reference: 'R2', type: 'debit', amount: 50, created_at: new Date().toISOString() }
      ],
      meta: { total: 2, page: 1, per_page: 10 },
      summary: { total_in: 100, total_out: 50 }
    }
  });

  render(<Dashboard />);
  
  await waitFor(() => expect(screen.getByText('R1')).toBeInTheDocument());
  expect(screen.getByText('R2')).toBeInTheDocument();

  // Mock filtered data (only credit)
  api.get.mockResolvedValueOnce({
    data: {
      data: [{ id: 1, reference: 'R1', type: 'credit', amount: 100, created_at: new Date().toISOString() }],
      meta: { total: 1, page: 1, per_page: 10 },
      summary: { total_in: 100, total_out: 0 }
    }
  });

  // Filter by credit
  const typeSelect = screen.getByDisplayValue('All Types');
  fireEvent.change(typeSelect, { target: { value: 'credit' } });

  // Verify only credit shows
  await waitFor(() => {
    expect(screen.getByText('R1')).toBeInTheDocument();
    expect(screen.queryByText('R2')).not.toBeInTheDocument();
  });
});

test('submits the form and renders the new row', async () => {
  // Mock wallet API call
  api.get.mockResolvedValueOnce({
    data: {
      id: 1,
      balance: 10000
    }
  });

  // Mock initial transactions (empty)
  api.get.mockResolvedValueOnce({
    data: {
      data: [],
      meta: { total: 0, page: 1, per_page: 10 },
      summary: { total_in: 0, total_out: 0 }
    }
  });

  render(<Dashboard />);

  await waitFor(() => expect(screen.getByText('New Transaction')).toBeInTheDocument());

  // Mock post response for creating transaction
  api.post.mockResolvedValueOnce({
    data: {
      transaction: {
        id: 3,
        reference: 'R3',
        type: 'credit',
        amount: 500,
        created_at: new Date().toISOString()
      },
      wallet: { id: 1, balance: 10500 }
    }
  });

  // Mock the refetch after creating transaction
  api.get.mockResolvedValueOnce({
    data: {
      data: [
        { id: 3, reference: 'R3', type: 'credit', amount: 500, created_at: new Date().toISOString() }
      ],
      meta: { total: 1, page: 1, per_page: 10 },
      summary: { total_in: 500, total_out: 0 }
    }
  });

  // Fill out the form
  const amountInput = screen.getByPlaceholderText('0.00');
  const referenceInput = screen.getByPlaceholderText(/TX-/);
  const submitButton = screen.getByText('Create Transaction');

  fireEvent.change(amountInput, { target: { value: '500' } });
  fireEvent.change(referenceInput, { target: { value: 'R3' } });
  fireEvent.click(submitButton);

  // Verify new transaction appears and summary updated
  await waitFor(() => {
    expect(screen.getByText('R3')).toBeInTheDocument();
    expect(screen.getByText((content, element) => {
      return element.textContent === '₦500';
    })).toBeInTheDocument();
  });
});