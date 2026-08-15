import '@testing-library/cypress/add-commands';
import 'cypress-plugin-tab';
import 'cypress-axe';

Cypress.Commands.add('checkPageA11y', (context?: string | Node) => {
  cy.injectAxe();
  cy.checkA11y(context, {
    runOnly: {
      type: 'tag',
      values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
    },
  });
});

declare global {
  namespace Cypress {
    interface Chainable {
      checkPageA11y(context?: string | Node): Chainable<void>;
    }
  }
}

export {};
