describe('Navigation', () => {
  it('should navigate to the sign in page', () => {
    // Start from the index page
    cy.visit('/')

    // The new url should include "/signin"
    cy.url().should('include', '/signin')
  })
})