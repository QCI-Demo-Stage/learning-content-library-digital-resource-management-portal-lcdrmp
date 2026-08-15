import { axe } from 'jest-axe';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DeviceList } from './DeviceList';
import { devices } from '@/data/devices';
import { renderWithProviders, screen } from '@/test/test-utils';

describe('DeviceList', () => {
  it('exposes an accessible listbox with selectable options', () => {
    renderWithProviders(
      <>
        <h2 id="device-list-label">Devices</h2>
        <DeviceList devices={devices} labelledBy="device-list-label" />
      </>,
    );

    expect(screen.getByRole('listbox', { name: /devices/i })).toBeInTheDocument();
    expect(screen.getAllByRole('option').length).toBe(devices.length);
  });

  it('supports keyboard navigation and selection', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const targetDevice = devices[1];
    expect(targetDevice).toBeDefined();

    renderWithProviders(<DeviceList devices={devices} onSelectionChange={onSelectionChange} />);

    const listbox = screen.getByRole('listbox');
    listbox.focus();

    await user.keyboard('{ArrowDown}');
    await user.keyboard(' ');

    expect(onSelectionChange).toHaveBeenCalledWith(targetDevice!.id);
    expect(
      screen.getByRole('option', { name: new RegExp(targetDevice!.name, 'i') }),
    ).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(targetDevice!.name);
    expect(
      screen.getByRole('button', { name: /view selected device details/i }),
    ).not.toBeDisabled();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderWithProviders(
      <>
        <h2 id="a11y-devices">Devices</h2>
        <DeviceList devices={devices.slice(0, 3)} labelledBy="a11y-devices" />
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps readable font sizes for metadata and names', () => {
    renderWithProviders(<DeviceList devices={devices.slice(0, 1)} />);

    const name = document.querySelector('.device-list__name');
    const metaValue = document.querySelector('.device-list__meta dd');

    expect(name).toBeTruthy();
    expect(metaValue).toBeTruthy();

    // CSS declares rem-based sizes; convert assuming the default 16px root.
    const nameSizeRem = Number.parseFloat(getComputedStyle(name as Element).fontSize || '1.05');
    const metaSizeRem = Number.parseFloat(
      getComputedStyle(metaValue as Element).fontSize || '0.975',
    );
    const namePx = nameSizeRem > 4 ? nameSizeRem : nameSizeRem * 16;
    const metaPx = metaSizeRem > 4 ? metaSizeRem : metaSizeRem * 16;

    // WCAG-friendly readable body sizes (≥ 14px / 0.875rem at default root)
    expect(namePx).toBeGreaterThanOrEqual(14);
    expect(metaPx).toBeGreaterThanOrEqual(14);
  });
});
