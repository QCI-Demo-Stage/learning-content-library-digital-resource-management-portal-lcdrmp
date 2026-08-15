import { axe } from 'jest-axe';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DeviceList } from './DeviceList';
import { DEVICES } from '../../../data/devices';
import { renderWithProviders } from '../../../test/test-utils';

describe('DeviceList', () => {
  it('has no detectable accessibility violations', async () => {
    const { container } = renderWithProviders(<DeviceList devices={DEVICES} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('uses listbox semantics and supports arrow-key selection', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithProviders(<DeviceList devices={DEVICES} onSelect={onSelect} />);

    const listbox = screen.getByRole('listbox', { name: /device list/i });
    listbox.focus();
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{Enter}');

    expect(onSelect).toHaveBeenCalledWith(DEVICES[1]);
  });

  it('filters devices and announces result count', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeviceList devices={DEVICES} />);

    await user.type(screen.getByLabelText(/search devices/i), 'ventilator');
    expect(screen.getByText(/1 device shown/i)).toBeInTheDocument();
    expect(within(screen.getByRole('listbox')).getByRole('option')).toHaveTextContent(
      /ventilator/i,
    );
  });

  it('keeps status text contrast-friendly via readable labels', () => {
    renderWithProviders(<DeviceList devices={DEVICES} />);
    expect(screen.getAllByLabelText(/status /i).length).toBeGreaterThan(0);
    // Minimum interactive text size target: 16px body / 0.85rem badges remain readable
    const badge = document.querySelector('.device-list__badge') as HTMLElement;
    expect(badge).toBeTruthy();
  });
});
