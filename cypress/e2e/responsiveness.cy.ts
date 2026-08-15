const viewports: Array<Cypress.ViewportPreset | [number, number]> = [
  'iphone-6',
  'ipad-2',
  [1280, 800],
];

describe('HEDCSP responsiveness', () => {
  viewports.forEach((viewport) => {
    const label = Array.isArray(viewport) ? `${viewport[0]}x${viewport[1]}` : viewport;

    it(`dashboard layout remains usable at ${label}`, () => {
      if (Array.isArray(viewport)) {
        cy.viewport(viewport[0], viewport[1]);
      } else {
        cy.viewport(viewport);
      }

      cy.visit('/');
      cy.get('.dashboard__metrics').should('be.visible');
      cy.get('.metric-card').should('have.length.at.least', 4);
      cy.get('main#main-content').should('be.visible');
    });

    it(`device list and filters remain usable at ${label}`, () => {
      if (Array.isArray(viewport)) {
        cy.viewport(viewport[0], viewport[1]);
      } else {
        cy.viewport(viewport);
      }

      cy.visit('/devices');
      cy.get('[role="search"]').should('be.visible');
      cy.get('[role="listbox"]').should('be.visible');
      cy.get('[role="option"]').first().should('be.visible');
    });

    it(`settings form stacks comfortably at ${label}`, () => {
      if (Array.isArray(viewport)) {
        cy.viewport(viewport[0], viewport[1]);
      } else {
        cy.viewport(viewport);
      }

      cy.visit('/settings');
      cy.get('.settings-form').should('be.visible');
      cy.get('.settings-section').should('have.length.at.least', 3);
    });
  });
});
