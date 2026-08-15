import { expect } from 'vitest';
import { axe, toHaveNoViolations } from 'jest-axe';
import type { RenderResult } from '@testing-library/react';

expect.extend(toHaveNoViolations);

export async function expectNoA11yViolations(container: RenderResult['container']): Promise<void> {
  const results = await axe(container, {
    rules: {
      // Landmark uniqueness is validated at page/layout level in Cypress.
      'landmark-unique': { enabled: false },
    },
  });
  expect(results).toHaveNoViolations();
}

export { axe, toHaveNoViolations };
