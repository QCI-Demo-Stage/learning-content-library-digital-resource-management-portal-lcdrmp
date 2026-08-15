import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { DeviceList } from '../DeviceList';
import { DEVICES } from '../../../data/devices';

expect.extend(toHaveNoViolations);

describe('DeviceList', () => {
  it('exposes a listbox with selectable options', () => {
    render(<DeviceList devices={DEVICES} labelledBy="devices-heading" />);

    const listbox = screen.getByRole('listbox', { name: 'Registered devices' });
    expect(listbox).toBeInTheDocument();
    expect(within(listbox).getAllByRole('option').length).toBe(DEVICES.length);
  });

  it('supports keyboard navigation and selection', async () => {
    const user = userEvent.setup();
    const onSelect = jest.fn();
    render(<DeviceList devices={DEVICES} onSelect={onSelect} />);

    const first = screen.getByRole('option', { name: /Infusion Pump A-12/i });
    first.focus();
    expect(first).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    const second = screen.getByRole('option', {
      name: /Patient Monitor B-04/i,
    });
    expect(second).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith('dev-1002');
  });

  it('filters devices and announces result count', async () => {
    const user = userEvent.setup();
    render(<DeviceList devices={DEVICES} />);

    await user.type(screen.getByLabelText(/filter devices/i), 'ventilator');

    expect(screen.getByText(/1 device shown/i)).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: /Ventilator C-07/i }),
    ).toBeInTheDocument();
  });

  it('has no axe accessibility violations', async () => {
    const { container } = render(
      <>
        <h1 id="devices-heading">Devices</h1>
        <DeviceList devices={DEVICES} labelledBy="devices-heading" />
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
