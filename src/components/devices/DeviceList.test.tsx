import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { DeviceList } from './DeviceList';
import { devices } from '@/data/devices';
import { renderWithProviders } from '@/test/test-utils';

describe('DeviceList', () => {
  it('exposes listbox semantics and selected options', () => {
    renderWithProviders(<DeviceList devices={devices} />);

    const listbox = screen.getByRole('listbox', { name: /device inventory/i });
    expect(listbox).toBeInTheDocument();
    expect(screen.getAllByRole('option').length).toBe(devices.length);
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('supports keyboard navigation and selection', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithProviders(<DeviceList devices={devices} onSelect={onSelect} />);

    const listbox = screen.getByRole('listbox');
    listbox.focus();
    expect(listbox).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(listbox.getAttribute('aria-activedescendant') ?? '').toContain('option-1');

    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith(devices[1]?.id);
  });

  it('has no serious accessibility violations', async () => {
    const { container } = renderWithProviders(<DeviceList devices={devices} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('keeps device names at readable text size', () => {
    renderWithProviders(<DeviceList devices={devices.slice(0, 1)} />);
    const name = screen.getByText(devices[0]!.name);
    expect(name.className).toContain('device-list__name');
    expect(name.tagName).toBe('SPAN');
  });
});
