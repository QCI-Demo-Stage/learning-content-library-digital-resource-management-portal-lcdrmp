describe('Accessibility (axe + WCAG 2.1 AA)', () => {
  const pages = [
    { path: '/dashboard', title: /Dashboard/ },
    { path: '/devices', title: /Devices/ },
    { path: '/devices/dev-1001', title: /Infusion Pump A-12/ },
    { path: '/settings', title: /Settings/ },
  ];

  pages.forEach(({ path, title }) => {
    it(`has no serious axe violations on ${path}`, () => {
      cy.visit(path);
      cy.get('h1').contains(title);
      cy.checkPageA11y();
    });
  });
});
