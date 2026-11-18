describe('Portfolio', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('opens the CV, downloads the PDF, and restores focus when closed', () => {
    const fileName = 'lalaine-aubrey-solano-cv.pdf';
    cy.contains('button', 'View CV').as('opener').click();

    cy.get('[role="dialog"]').within(() => {
      cy.contains('button', 'Close').should('be.focused');
      cy.get('iframe[title="Curriculum vitae"]')
        .should('have.attr', 'src', `/documents/${fileName}`);
      cy.request(`/documents/${fileName}`).its('headers.content-type').should('include', 'application/pdf');
      cy.contains('a', 'Download').should('have.attr', 'download', fileName).click();
    });
    cy.readFile(`cypress/downloads/${fileName}`, 'binary').should('match', /^%PDF-/);

    cy.contains('button', 'Close').type('{esc}');
    cy.get('[role="dialog"]').should('not.exist');
    cy.get('@opener').should('be.focused');
  });

  it('renders a floor plan and advances to the next page', () => {
    cy.contains('article', 'Multi-storey floor plans').contains('button', /^View$/).as('opener').click();

    cy.get('[role="dialog"]').within(() => {
      cy.contains(/Page 1 of \d+/).should('be.visible');
      cy.get('canvas').should(($canvas) => {
        const canvas = $canvas[0];
        const context = canvas.getContext('2d');
        const pixel = context.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1);
        expect(pixel.data[3], 'painted PDF pixel').to.be.greaterThan(0);
      });
      cy.contains('button', 'Next').click();
      cy.contains(/Page 2 of \d+/).should('be.visible');
      cy.contains('button', 'Close').click();
    });
    cy.get('@opener').should('be.focused');
  });
});
