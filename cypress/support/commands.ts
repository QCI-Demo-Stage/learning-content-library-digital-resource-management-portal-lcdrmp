import 'cypress-axe';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      checkPageA11y(context?: string | Node): Chainable<void>;
      findMainHeading(text: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}

Cypress.Commands.add('findMainHeading', (text: string) => {
  return cy.get('main h1').should('contain.text', text);
});

Cypress.Commands.add('checkPageA11y', (context) => {
  cy.injectAxe();
  cy.checkA11y(
    context,
    {
      includedImpacts: ['critical', 'serious'],
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    },
    undefined,
    true,
  );
});

export {};
