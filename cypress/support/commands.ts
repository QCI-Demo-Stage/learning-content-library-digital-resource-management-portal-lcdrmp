import 'cypress-axe';

Cypress.Commands.add('checkA11yPage', (context?: string | Node | null) => {
  cy.injectAxe();
  cy.checkA11y(
    context ?? undefined,
    {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    },
    (violations) => {
      violations.forEach((violation) => {
        violation.nodes.forEach((node) => {
          cy.task(
            'log',
            `[a11y] ${violation.id} (${violation.impact}): ${violation.help} | target=${node.target.join(',')} | ${node.failureSummary ?? ''}`,
          );
        });
      });
    },
  );
});

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      checkA11yPage(context?: string | Node | null): Chainable<void>;
    }
  }
}

export {};
