import { axe } from 'jest-axe';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { DeviceDetailPage } from './DeviceDetailPage';
import { renderWithProviders, screen } from '@/test/test-utils';

function renderDeviceDetail(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/devices/:deviceId" element={<DeviceDetailPage />} />
    </Routes>,
    { route },
  );
}

describe('DeviceDetailPage', () => {
  it('renders device details with labeled actions', () => {
    renderDeviceDetail('/devices/dev-1001');

    expect(
      screen.getByRole('heading', { level: 1, name: /infusion pump a-12/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /request configuration sync/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /queue ota update review/i })).toBeInTheDocument();
  });

  it('supports keyboard focus for interactive actions', async () => {
    const user = userEvent.setup();
    renderDeviceDetail('/devices/dev-1001');

    const syncButton = screen.getByRole('button', { name: /request configuration sync/i });
    syncButton.focus();
    expect(syncButton).toHaveFocus();

    await user.keyboard('{Tab}');
    expect(screen.getByRole('button', { name: /queue ota update review/i })).toHaveFocus();
  });

  it('announces missing devices accessibly', () => {
    renderDeviceDetail('/devices/missing-id');

    expect(screen.getByRole('heading', { name: /device not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to device list/i })).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderDeviceDetail('/devices/dev-1002');
    expect(await axe(container)).toHaveNoViolations();
  });
});
