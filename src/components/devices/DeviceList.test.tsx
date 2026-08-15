import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DeviceList } from './DeviceList';
import { devices } from '@/data/devices';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithProviders } from '@/test/test-utils';

describe('DeviceList', () => {
  it('renders a keyboard-navigable listbox with semantic options', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    renderWithProviders(
      <DeviceList
        devices={devices.slice(0, 3)}
        selectedId={devices[0]?.id ?? null}
        onSelect={onSelect}
      />,
    );

    const listbox = screen.getByRole('listbox', { name: /device inventory/i });
    expect(listbox).toBeInTheDocument();

    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveAttribute('aria-selected', 'true');

    options[0]?.focus();
    await user.keyboard('{ArrowDown}');
    expect(options[1]).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith(devices[1]?.id);
  });

  it('announces an empty state when no devices are available', () => {
    renderWithProviders(<DeviceList devices={[]} />);
    expect(screen.getByRole('status')).toHaveTextContent(/no devices match/i);
  });

  it('has no critical accessibility violations', async () => {
    const { container } = renderWithProviders(
      <DeviceList devices={devices.slice(0, 2)} labelledBy="devices-heading" />,
    );
    // labelledBy requires the referenced heading in the DOM for perfect a11y;
    // include a matching label element for axe.
    const heading = document.createElement('h1');
    heading.id = 'devices-heading';
    heading.textContent = 'Devices';
    container.prepend(heading);

    await expectNoA11yViolations(container);
  });

  it('exposes device names with sufficient text styling for readability', () => {
    renderWithProviders(<DeviceList devices={devices.slice(0, 1)} />);
    expect(screen.getByText(devices[0]?.name ?? '')).toHaveClass('device-list__name');
  });
});
