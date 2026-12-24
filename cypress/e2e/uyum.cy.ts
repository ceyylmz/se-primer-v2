import config from '../../model/config.json';

const bas = (t: string) => cy.contains('button', t).click();
function basla(seviye = 'Yeni başladım') {
  bas(seviye);
  bas('QA mühendisi');
  bas('Veriyi korumak');
  bas('Senaryoyu başlat');
}

describe('Uyum modeli', () => {
  it('kabul örneği 6: aynı sahnede iki oyuncuya iki farklı karar verir', () => {
    // Düşünen oyuncu
    cy.visit('/');
    basla();
    cy.wait(25_000);
    bas('Sonuç ekranını geçici olarak kapat');
    bas('Sonraki karara geç');
    cy.contains('Karar 2 / 3');
    cy.get('[data-cy=uyum]').should('have.attr', 'data-destek', 'false');
    cy.get('[data-cy=destek]').should('not.exist');

    // Aceleci ve kararsız oyuncu
    cy.visit('/');
    basla();
    ['A', 'B', 'A', 'B', 'A', 'B'].forEach((s) => cy.contains('button', s === 'A' ? 'Sonuç ekranını' : 'Ekranı açık').trigger('pointerover', { force: true }));
    bas('Ekranı açık bırakıp önce hatayı araştır');
    bas('Sonraki karara geç');
    cy.contains('Karar 2 / 3');
    cy.get('[data-cy=uyum]').should('have.attr', 'data-destek', 'true');
    cy.get('[data-cy=destek]').should('be.visible').and('not.contain', 'sentetik');
    cy.contains('button', 'Tek hesapta').should('be.enabled');
    cy.contains('button', 'İki sentetik hasta').should('be.enabled');
  });

  it('destek, süreli oyuncuya 20 saniye ekler ve anlatımı sadeleştirir', () => {
    cy.visit('/');
    basla('Deneyimliyim');
    bas('Ekranı açık bırakıp önce hatayı araştır');
    bas('Sonraki karara geç');
    cy.get('[data-cy=uyum]').should('have.attr', 'data-destek', 'true');
    cy.contains(/^7[0-9]s$/).should('be.visible');
    bas('Tek hesapta');
    cy.contains('Sade açıklama').should('exist');
  });

  it('kabul örneği 7: model bozuksa oyun desteksiz sürer', () => {
    // Model paketten de Hugging Face'ten de gelse aynı uzantıyı taşır.
    cy.intercept('GET', /\/model(-[\w-]+)?\.onnx$/, { body: 'bozuk dosya' }).as('model');
    cy.visit('/');
    basla();
    cy.wait('@model');
    ['Ekranı açık', 'Tek hesapta', 'Görseli genel'].forEach((s, i) => {
      bas(s);
      bas(i < 2 ? 'Sonraki karara geç' : 'Sonuçları gör');
    });
    cy.contains(/riskli son/i).should('be.visible');
    cy.get('[data-cy=uyum]').should('not.exist');
  });

  it('veri toplama modu onay ister, üç satır yazar ve desteği kapalı tutar', () => {
    cy.visit('/?veri=1');
    cy.contains('button', 'Senaryoyu başlat').should('not.exist');
    bas('Kabul ediyorum, başla');
    basla();
    bas('Sonuç ekranını');
    bas('Sonraki karara geç');
    cy.get('[data-cy=uyum]').should('not.exist');
    bas('Tek hesapta');
    bas('Sonraki karara geç');
    bas('Verileri maskele');
    bas('Sonuçları gör');
    cy.get('[data-cy=veri-seridi]').should('contain', '0/5').and('contain', '1 oyun sayılmadı');
    cy.window().then((w) => {
      const s = JSON.parse(w.localStorage.getItem('uyum-satirlar')!);
      expect(s.map((x: { riskli_secti: number }) => x.riskli_secti)).to.deep.equal([0, 1, 0]);
      expect(Object.keys(s[0].davranis)).to.have.length(config.ozellikler.length);
    });
  });
});
