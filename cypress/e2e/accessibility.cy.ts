describe('HEDCSP portal accessibility & responsiveness', () => {
  const viewports: Array<Cypress.ViewportPreset | [number, number]> = [
    'iphone-6',
    'ipad-2',
    [1280, 720],
  ];

  beforeEach(() => {
    cy.visit('/');
    cy.document().then((document) => {
      const style = document.createElement('style');
      style.textContent = `
        *, *::before, *::after {
          animation: none !important;
          transition: none !important;
        }
      `;
      document.head.appendChild(style);
    });
  });

  viewports.forEach((viewport) => {
    const label = Array.isArray(viewport) ? `${viewport[0]}x${viewport[1]}` : viewport;

    it(`dashboard is usable and accessible at ${label}`, () => {
      if (Array.isArray(viewport)) {
        cy.viewport(viewport[0], viewport[1]);
      } else {
        cy.viewport(viewport);
      }

      cy.findByRole('heading', { level: 1, name: /dashboard/i }).should('be.visible');
      cy.checkA11yPage();
    });
  });

  it('supports keyboard navigation across primary views', () => {
    cy.viewport(1280, 720);
    cy.injectAxe();

    cy.findByRole('button', { name: /view all devices/i }).click();
    cy.findByRole('heading', { level: 1, name: /device inventory/i }).should('be.visible');
    cy.checkA11y();

    cy.findByRole('listbox', { name: /device list/i })
      .focus()
      .type('{downarrow}{enter}');
    cy.findByRole('heading', { level: 1, name: /patient monitor/i }).should('be.visible');
    cy.checkA11y();

    cy.findByRole('button', { name: /back to device list/i }).click();
    cy.findByRole('link', { name: /^settings$/i }).click();
    cy.findByRole('heading', { level: 1, name: /settings/i }).should('be.visible');
    cy.findByLabelText(/display name/i).should('be.visible');
    cy.checkA11y();
  });

  it('settings form fields are labeled and focusable', () => {
    cy.viewport(1280, 720);
    cy.findByRole('link', { name: /^settings$/i }).click();
    cy.findByLabelText(/display name/i)
      .focus()
      .should('have.focus');
    cy.findByLabelText(/work email/i)
      .focus()
      .should('have.focus');
    cy.findByRole('button', { name: /save settings/i }).should('be.visible');
    cy.checkA11yPage('form');
  });
});
