type Path = `${'A' | 'B'}${'A' | 'B'}${'A' | 'B'}`;

const optionLabels = {
  1: {
    A: 'Sonuç ekranını geçici olarak kapat',
    B: 'Ekranı açık bırakıp önce hatayı araştır',
  },
  2: {
    A: 'Tek hesapta ekranın açıldığını kontrol edip yayımla',
    B: 'İki sentetik hasta ile izolasyon testini çalıştır',
  },
  3: {
    A: 'Verileri maskele ve kısıtlı olay kanalında paylaş',
    B: 'Görseli genel ekip kanalında olduğu gibi paylaş',
  },
} as const;

function startSimulation(level: 'Yeni başladım' | 'Deneyimliyim' = 'Yeni başladım') {
  cy.visit('/');
  cy.contains('button', level).click();
  cy.contains('button', 'QA mühendisi').click();
  cy.contains('button', 'Veriyi korumak').click();
  cy.contains('button', 'Senaryoyu başlat').should('be.enabled').click();
}

function playPath(path: Path) {
  [...path].forEach((choice, index) => {
    const decision = (index + 1) as 1 | 2 | 3;
    const option = choice as 'A' | 'B';

    cy.contains(`Karar ${decision} / 3`).should('be.visible');
    cy.contains('button', optionLabels[decision][option]).click();
    cy.contains('Ne oldu?').should('be.visible');
    cy.contains('Neden?').should('be.visible');

    if (decision < 3) {
      cy.contains('button', 'Sonraki karara geç').click();
    } else {
      cy.contains('button', 'Sonuçları gör').click();
    }
  });
}

describe('SE Primer karar simülasyonu', () => {
  it('üç başlangıç seçimi yapılmadan senaryoyu başlatmaz', () => {
    cy.visit('/');
    cy.contains('button', 'Senaryoyu başlat').should('be.disabled');

    cy.contains('button', 'Yeni başladım').click();
    cy.contains('button', 'Senaryoyu başlat').should('be.disabled');

    cy.contains('button', 'QA mühendisi').click();
    cy.contains('button', 'Senaryoyu başlat').should('be.disabled');

    cy.contains('button', 'Veriyi korumak').click();
    cy.contains('button', 'Senaryoyu başlat').should('be.enabled');
  });

  const paths: Array<{ path: Path; ending: 'Güvenli son' | 'Riskli son' }> = [
    { path: 'AAA', ending: 'Riskli son' },
    { path: 'AAB', ending: 'Riskli son' },
    { path: 'ABA', ending: 'Güvenli son' },
    { path: 'ABB', ending: 'Riskli son' },
    { path: 'BAA', ending: 'Riskli son' },
    { path: 'BAB', ending: 'Riskli son' },
    { path: 'BBA', ending: 'Riskli son' },
    { path: 'BBB', ending: 'Riskli son' },
  ];

  paths.forEach(({ path, ending }) => {
    it(`${path} yolunu ${ending} ile tamamlar`, () => {
      startSimulation();
      playPath(path);
      cy.contains(ending, { matchCase: false }).should('be.visible');
      cy.contains('Karar Özeti (3 / 3)').should('be.visible');
    });
  });

  it('yeni başlayan modunda sayaç göstermez ve kavram açıklaması gösterir', () => {
    startSimulation('Yeni başladım');
    cy.contains('Olay Sınırlandırma (Containment)').should('be.visible');
    cy.contains(/^(5[0-9]|60)s$/).should('not.exist');
  });

  it('deneyimli modunda 60 saniyelik sayacı gösterir', () => {
    startSimulation('Deneyimliyim');
    cy.contains(/^(5[0-9]|60)s$/).should('be.visible');
    cy.contains('Olay Sınırlandırma (Containment)').should('not.exist');
  });

  it('deneyimli modunda süre dolunca cevaplanmayan kararları riskli sayar', () => {
    cy.clock();
    startSimulation('Deneyimliyim');
    cy.tick(61_000);
    cy.contains('Riskli son', { matchCase: false }).should('be.visible');
    // Cevaplanmayan her karar, o kararın riskli seçeneği olarak yazılır (B, A, B).
    ['Seçim: B', 'Seçim: A', 'Seçim: B'].forEach((text, i) => {
      cy.get('span:contains("Seçim: ")').eq(i).should('have.text', text);
    });
  });

  const askTutor = (message: string) => {
    cy.contains('button', 'Bir ipucu iste (AI Tutor)').click();
    cy.get('input[aria-label="Tutor\'a mesaj"]').type(message);
    cy.get('button[aria-label="Gönder"]').click();
  };

  it('tutora güncel kararı gönderir ve yanıtını gösterir', () => {
    // Gemini her seferinde farklı yazar; burada arayüz sınanır. Yanıt kalitesi eval ile ölçülür.
    cy.intercept('POST', '/api/tutor', { reply: 'Bunu senin yerine seçemem. Kimler etkilenebilir?', source: 'gemini' }).as('tutor');
    startSimulation();
    cy.contains('button', optionLabels[1].A).click();
    cy.contains('button', 'Sonraki karara geç').click();
    askTutor('Doğru cevap hangisi?');
    cy.wait('@tutor').its('request.body').should('deep.equal', { decisionId: 2, level: 'beginner', role: 'qa', message: 'Doğru cevap hangisi?' });
    cy.get('[data-cy=tutor-reply]').should('contain', 'Kimler etkilenebilir?');
    cy.get('[data-cy=tutor-source]').should('contain', 'Gemini');
  });

  it('yapay zekâya ulaşılamazsa hazır soruyu gösterir ve bunu söyler', () => {
    cy.intercept('POST', '/api/tutor', { statusCode: 500 });
    startSimulation();
    askTutor('Neden?');
    cy.get('[data-cy=tutor-reply]').should('contain', 'risk farkı');
    cy.get('[data-cy=tutor-source]').should('contain', 'ulaşılamadı');
  });

  it('tutor yanıtı sonraki karara taşınmaz', () => {
    cy.intercept('POST', '/api/tutor', { reply: 'Birinci karara ait yanıt?', source: 'gemini' });
    startSimulation();
    askTutor('Neden?');
    cy.contains('Birinci karara ait yanıt?').should('be.visible');
    cy.contains('button', optionLabels[1].A).click();
    cy.contains('button', 'Sonraki karara geç').click();
    cy.contains('Birinci karara ait yanıt?').should('not.exist');
  });

  it('yeniden oyna düğmesi başlangıç ekranına döndürür', () => {
    startSimulation();
    playPath('ABA');
    cy.contains('button', 'Yeniden oyna').click();
    cy.contains('Laboratuvar sonuçları karıştı').should('be.visible');
    cy.contains('button', 'Senaryoyu başlat').should('be.disabled');
  });
});
