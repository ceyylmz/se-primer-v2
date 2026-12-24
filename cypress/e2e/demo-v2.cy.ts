/**
 * 60-90 saniyelik demo: aynı sahnede modelin iki farklı karar verdiği iki oyuncu.
 * `npm run demo` kaydeder: cypress/videos/demo-v2.cy.ts.mp4. Model gerçektir, yanıtı taklit edilmez.
 */
const bekle = (ms: number) => cy.wait(ms);
const bas = (t: string) => cy.contains('button', t).click();
const baslik = (t: string) => cy.document().then((d) => {
  let e = d.getElementById('demo-baslik');
  if (!e) {
    e = d.createElement('div');
    e.id = 'demo-baslik';
    e.setAttribute('style', 'position:fixed;left:0;right:0;bottom:0;z-index:99;padding:10px 16px;background:#F59E42;color:#071A2E;font:600 14px Inter,sans-serif;text-align:center');
    d.body.append(e);
  }
  e.textContent = t;
});
function basla() {
  bas('Yeni başladım');
  bas('QA mühendisi');
  bas('Veriyi korumak');
  bekle(800);
  bas('Senaryoyu başlat');
}
const uyumuGoster = (beklenen: string) => {
  cy.contains('Karar 2 / 3');
  cy.get('[data-cy=uyum]', { timeout: 20_000 }).should('have.attr', 'data-destek', beklenen).scrollIntoView();
};

it('Aynı sahne, iki oyuncu, iki karar', () => {
  cy.visit('/');
  baslik('1. oyuncu: okuyor ve düşünüyor');
  bekle(2500);
  basla();
  bekle(25_000);
  bas('Sonuç ekranını geçici olarak kapat');
  bekle(2500);
  bas('Sonraki karara geç');
  uyumuGoster('false');
  baslik('Model: destek gerekmiyor. Sahne değişmedi.');
  bekle(6000);

  cy.visit('/');
  baslik('2. oyuncu: seçenekler arasında gidip geliyor, aceleyle seçiyor');
  bekle(1500);
  basla();
  ['Sonuç ekranını', 'Ekranı açık', 'Sonuç ekranını', 'Ekranı açık', 'Sonuç ekranını', 'Ekranı açık'].forEach((s) => {
    cy.contains('button', s).trigger('pointerover', { force: true });
    bekle(250);
  });
  bas('Ekranı açık bırakıp önce hatayı araştır');
  bekle(2500);
  bas('Sonraki karara geç');
  uyumuGoster('true');
  cy.get('[data-cy=destek]').scrollIntoView().should('be.visible');
  baslik('Aynı sahne. Model: destek gerekiyor. Soru kartı açıldı.');
  bekle(8000);

  cy.visit('/?parite=1');
  cy.get('[data-cy=p]', { timeout: 30_000 }).should('have.length', 5);
  bekle(6000);
});
