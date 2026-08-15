/// <reference types="cypress" />
/// <reference types="cypress-axe" />

declare namespace Cypress {
  interface Chainable {
    checkPageA11y(context?: string | Node): Chainable<void>;
  }
}

export {};
