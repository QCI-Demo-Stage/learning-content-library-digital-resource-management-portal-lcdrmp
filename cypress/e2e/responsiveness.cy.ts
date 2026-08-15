const viewports: Array<Cypress.ViewportPreset | [number, number]> = [
  'iphone-6',
  'ipad-2',
  [1280, 720],
];

describe('Responsiveness', () => {
  viewports.forEach((viewport) => {
    const label = Array.isArray(viewport) ? `${viewport[0]}x${viewport[1]}` : viewport;

    it(`renders primary pages without horizontal overflow at ${label}`, () => {
      if (Array.isArray(viewport)) {
        cy.viewport(viewport[0], viewport[1]);
      } else {
        cy.viewport(viewport);
      }

      ['/dashboard', '/devices', '/devices/dev-1001', '/settings'].forEach((path) => {
        cy.visit(path);
        cy.get('h1').should('be.visible');
        cy.document().then((doc) => {
          const root = doc.documentElement;
          expect(root.scrollWidth).to.be.lte(root.clientWidth + 1);
        });
      });
    });
  });

  it('adapts the dashboard summary grid across breakpoints', () => {
    cy.viewport(375, 667);
    cy.visit('/dashboard');
    cy.get('.grid').should('exist');
    cy.get('.stat-card').should('have.length.at.least', 4);

    cy.viewport(1024, 768);
    cy.get('.stat-card').should('be.visible');
  });
});
