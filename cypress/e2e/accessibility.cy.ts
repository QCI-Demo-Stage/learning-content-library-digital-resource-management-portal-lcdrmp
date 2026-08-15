describe('HEDCSP accessibility', () => {
  const pages = [
    { path: '/', name: 'Dashboard' },
    { path: '/devices', name: 'Devices' },
    { path: '/devices/dev-1001', name: 'Device detail' },
    { path: '/settings', name: 'Settings' },
  ];

  pages.forEach(({ path, name }) => {
    it(`${name} page has no WCAG 2.1 A/AA violations`, () => {
      cy.visit(path);
      cy.get('main#main-content').should('exist');
      cy.checkPageA11y();
    });
  });

  it('supports keyboard navigation across primary nav links', () => {
    cy.visit('/');
    cy.get('#primary-navigation .site-nav__list').as('navList');
    cy.get('@navList').find('a').eq(0).focus().should('be.focused').and('contain.text', 'Dashboard');
    cy.get('@navList').trigger('keydown', { key: 'ArrowRight', code: 'ArrowRight', which: 39 });
    cy.focused().should('contain.text', 'Devices');
    cy.get('@navList').trigger('keydown', { key: 'ArrowRight', code: 'ArrowRight', which: 39 });
    cy.focused().should('contain.text', 'Settings');
    cy.focused().click();
    cy.location('pathname').should('eq', '/settings');
  });

  it('device list supports arrow-key selection', () => {
    cy.visit('/devices');
    cy.get('[role="listbox"]').focus().type('{downarrow}{enter}');
    cy.location('pathname').should('match', /\/devices\/dev-/);
  });

  it('settings form fields are labeled and keyboard reachable', () => {
    cy.visit('/settings');
    cy.contains('label', /display name/i).should('exist');
    cy.get('.settings-form input[name="displayName"]').focus().should('be.focused');
    cy.get('.settings-form button[type="submit"]').click();
    cy.contains(/settings saved successfully/i).should('be.visible');
  });
});
