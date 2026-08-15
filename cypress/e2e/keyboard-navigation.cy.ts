describe('Keyboard navigation', () => {
  it('exposes a skip link that moves focus to main content', () => {
    cy.visit('/dashboard');
    cy.get('.skip-link').focus().should('be.visible').and('have.focus');
    cy.focused().click();
    cy.get('#main-content').should('have.focus');
  });

  it('supports arrow-key movement in primary navigation', () => {
    cy.visit('/dashboard');
    cy.get('nav[aria-label="Primary"] a').first().focus().should('have.focus');
    cy.focused().trigger('keydown', { key: 'ArrowDown', bubbles: true });
    cy.get('nav[aria-label="Primary"] a').eq(1).should('have.focus');
  });

  it('supports device list arrow-key selection and activation', () => {
    cy.visit('/devices');
    cy.get('[role="option"]').first().focus().should('have.focus');
    cy.get('[role="listbox"]').trigger('keydown', { key: 'ArrowDown', bubbles: true });
    cy.get('[role="option"]').eq(1).focus();
    cy.get('[role="listbox"]').trigger('keydown', { key: 'Enter', bubbles: true });
    cy.location('pathname').should('match', /\/devices\/dev-/);
  });

  it('supports settings form keyboard save flow', () => {
    cy.visit('/settings');
    cy.contains('h1', /Settings/);
    cy.get('input[name="displayName"]').focus().clear().type('Casey Morgan');
    cy.get('button[type="submit"]').focus().type('{enter}');
    cy.contains(/Settings saved successfully/i).should('exist');
  });
});
