import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { AppLayout } from '../AppLayout';
import { ThemeProvider } from '../../../theme';

expect.extend(toHaveNoViolations);

describe('AppLayout accessibility', () => {
  it('has no detectable axe violations in the core layout', async () => {
    const { container } = render(
      <ThemeProvider initialTheme="light">
        <AppLayout currentPath="#dashboard">
          <h1>Dashboard</h1>
          <p>Accessible layout sample content.</p>
        </AppLayout>
      </ThemeProvider>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
