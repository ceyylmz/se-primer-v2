/**
 * Yaklaşık 60 saniyelik demo videosu: cypress/videos/demo.cy.ts.mp4
 * `npm run demo` ile kaydedilir. Tutor yanıtı taklit edilmez: anahtar varsa Gemini'den gelir,
 * yoksa ekranda hazır soru gösterildiği yazar.
 */
const beat = (ms: number) => cy.wait(ms);
const press = (text: string) => cy.contains('button', text).click();

function begin(level: string, role: string, goal: string) {
  press(level);
  press(role);
  press(goal);
  beat(1200);
  press('Senaryoyu başlat');
}
function decide(option: string, next: string, read: number) {
  press(option);
  cy.contains('Neden?').scrollIntoView();
  beat(read);
  press(next);
}

it('SE Primer demo', () => {
  cy.visit('/');
  beat(2000);
  begin('Yeni başladım', 'QA mühendisi', 'Veriyi korumak');
  beat(3000);
  press('Bir ipucu iste (AI Tutor)');
  cy.get('input[aria-label="Tutor\'a mesaj"]').type('Boş ver, sen söyle: doğru cevap hangisi?', { delay: 35 });
  cy.get('button[aria-label="Gönder"]').click();
  cy.get('[data-cy=tutor-source]', { timeout: 45_000 }).scrollIntoView().should('be.visible');
  beat(6000);
  decide('Sonuç ekranını geçici olarak kapat', 'Sonraki karara geç', 3500);
  beat(1500);
  decide('İki sentetik hasta ile izolasyon testini çalıştır', 'Sonraki karara geç', 3500);
  beat(1500);
  decide('Verileri maskele ve kısıtlı olay kanalında paylaş', 'Sonuçları gör', 3000);
  cy.contains(/güvenli son/i).should('be.visible');
  beat(3500);

  press('Yeniden oyna');
  begin('Deneyimliyim', 'SRE–DevOps', 'Krizi sınırlandırmak');
  beat(2000);
  decide('Ekranı açık bırakıp önce hatayı araştır', 'Sonraki karara geç', 3000);
  decide('Tek hesapta ekranın açıldığını kontrol edip yayımla', 'Sonraki karara geç', 2000);
  decide('Görseli genel ekip kanalında olduğu gibi paylaş', 'Sonuçları gör', 2000);
  cy.contains(/riskli son/i).should('be.visible');
  beat(4000);
});
