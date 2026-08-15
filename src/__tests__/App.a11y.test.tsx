import { act, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import App from '../App';

async function navigateToHash(hash: string): Promise<void> {
  await act(async () => {
    window.location.hash = hash;
    // jsdom emits hashchange on a macrotask; flush it inside act.
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  });
}

describe('App accessibility integration', () => {
  beforeEach(async () => {
    await navigateToHash('#dashboard');
  });

  it('keeps the skip link and main landmark available', () => {
    render(<App />);
    expect(
      screen.getByRole('link', { name: /skip to main content/i }),
    ).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('routes between accessible pages without axe violations', async () => {
    const { container } = render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    await navigateToHash('#settings');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Settings' }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    await navigateToHash('#devices');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Devices' }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
