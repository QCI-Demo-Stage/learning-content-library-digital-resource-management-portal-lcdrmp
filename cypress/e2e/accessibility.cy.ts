describe('HEDCSP accessibility and responsiveness', () => {
  const pages = [
    { hash: '#dashboard', heading: 'Dashboard' },
    { hash: '#devices', heading: 'Devices' },
    { hash: '#devices/dev-1001', heading: 'Infusion Pump A-12' },
    { hash: '#settings', heading: 'Settings' },
  ] as const;

  pages.forEach(({ hash, heading }) => {
    it(`meets WCAG 2.1 AA checks on ${hash}`, () => {
      cy.visit(`/${hash}`);
      cy.findMainHeading(heading);
      cy.checkPageA11y();
    });
  });

  it('supports keyboard focus on primary navigation and device list', () => {
    cy.visit('/#devices');
    cy.findMainHeading('Devices');

    cy.contains('a.navigation__link', 'Dashboard').focus();
    cy.focused().should('contain.text', 'Dashboard');
    cy.focused().trigger('keydown', { key: 'ArrowRight' });
    cy.focused().should('contain.text', 'Devices');

    cy.contains('[role="option"]', 'Infusion Pump A-12').focus();
    cy.focused().trigger('keydown', { key: 'ArrowDown' });
    cy.focused().should('contain.text', 'Patient Monitor B-04');
    cy.focused().trigger('keydown', { key: 'Enter' });
    cy.findMainHeading('Patient Monitor B-04');
  });

  it('adapts layout across mobile, tablet, and desktop breakpoints', () => {
    const viewports: Array<Cypress.ViewportPreset | [number, number]> = [
      'iphone-6',
      'ipad-2',
      [1280, 800],
    ];

    viewports.forEach((viewport) => {
      if (Array.isArray(viewport)) {
        cy.viewport(viewport[0], viewport[1]);
      } else {
        cy.viewport(viewport);
      }

      cy.visit('/#dashboard');
      cy.get('.dashboard-page__summary').should('be.visible');
      cy.get('.dashboard-page__stat').should('have.length', 4);
      cy.get('#main-content').should('be.visible');

      cy.visit('/#settings');
      cy.get('.settings-page__form').should('be.visible');
      cy.get('.settings-page__field label').its('length').should('be.gte', 4);
    });
  });

  it('keeps settings controls labeled and operable by keyboard', () => {
    cy.visit('/#settings');
    cy.findMainHeading('Settings');

    cy.get('input[name="displayName"]').clear().type('Biomed Lead');
    cy.contains('button', 'Save settings').focus().type('{enter}');
    cy.get('[role="status"]').should('contain.text', 'Settings saved');
  });
});
