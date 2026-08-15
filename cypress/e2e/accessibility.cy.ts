const viewports = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 800 },
] as const;

describe('HEDCSP accessibility and responsiveness', () => {
  viewports.forEach(({ name, width, height }) => {
    it(`dashboard meets WCAG checks on ${name}`, () => {
      cy.viewport(width, height);
      cy.visit('/');
      cy.findByRole('heading', { name: /operations dashboard/i }).should('be.visible');
      cy.checkPageA11y();
    });
  });

  it('supports keyboard navigation across primary destinations', () => {
    cy.visit('/');
    cy.findByRole('link', { name: /skip to main content/i }).focus();
    cy.focused().should('contain.text', 'Skip to main content');
    cy.focused().click();
    cy.get('#main-content').should('be.focused');

    cy.findByRole('navigation', { name: /primary/i })
      .findByRole('link', { name: /^devices$/i })
      .click();
    cy.location('pathname').should('eq', '/devices');
    cy.findByRole('heading', { name: /device inventory/i }).should('be.visible');
  });

  it('device list supports arrow-key selection', () => {
    cy.visit('/devices');
    cy.findByRole('listbox', { name: /device inventory/i }).focus();
    cy.focused().type('{downarrow} ');
    cy.get('.device-list__selection').should('contain.text', 'Selected device');
    cy.findByRole('button', { name: /view selected device details/i }).should('not.be.disabled');
  });

  it('device detail page is accessible and responsive', () => {
    cy.viewport(375, 812);
    cy.visit('/devices/dev-1001');
    cy.findByRole('heading', { name: /infusion pump a-12/i }).should('be.visible');
    cy.findByRole('navigation', { name: /breadcrumb/i }).should('be.visible');
    cy.checkPageA11y();

    cy.viewport(1280, 800);
    cy.checkPageA11y();
  });

  it('settings form controls are labeled and accessible', () => {
    cy.visit('/settings');
    cy.findByLabelText(/display name/i).should('be.visible').type('{selectall}Portal Admin');
    cy.findByLabelText(/work email/i).should('be.visible');
    cy.findByRole('button', { name: /save settings/i }).click();
    cy.get('.settings-status').should('contain.text', 'Settings saved');
    cy.checkPageA11y();
  });
});
