import parite from '../../tests/parite.json';

describe('Diferansiyel test: Python (kahin) ile tarayıcı', () => {
  it('beş referans girdide fark 1e-4 toleransının altındadır', () => {
    cy.visit('/?parite=1');
    cy.get('[data-cy=p]', { timeout: 30_000 }).should('have.length', parite.ornekler.length).each(($td, i) => {
      const p = Number($td.text());
      expect(Math.abs(p - parite.ornekler[i].p), `örnek ${i + 1}: Python ${parite.ornekler[i].p}, tarayıcı ${p}`).to.be.lessThan(1e-4);
    });
  });
});
