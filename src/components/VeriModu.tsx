import React, { useState } from 'react';
import { csv, oku, okunmusOturumlar, tamOturumlar, yaz, yeniKatilimci, type Satir } from '../uyum/kayit.ts';

/** Veri toplama modunun üst şeridi: açık onay, sayaç, indirme ve katılımcı değiştirme. */
export const VeriModu: React.FC<{ onay: boolean; setOnay: (v: boolean) => void; yenile: () => void }> = ({ onay, setOnay, yenile }) => {
  const [katilimci, setKatilimci] = useState(() => oku('uyum-katilimci', ''));
  const satirlar = tamOturumlar(oku<Satir[]>('uyum-satirlar', []));
  const gecerli = okunmusOturumlar(satirlar);
  const benim = new Set(gecerli.filter((s) => s.katilimci_id === katilimci).map((s) => s.oturum_id)).size;
  const toplam = new Set(satirlar.map((s) => s.oturum_id)).size;
  const gecerliToplam = new Set(gecerli.map((s) => s.oturum_id)).size;

  const katil = () => {
    const k = yeniKatilimci();
    yaz('uyum-katilimci', k);
    yaz('uyum-tekrar', 0);
    setKatilimci(k);
    setOnay(true);
  };
  const indir = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv(satirlar)], { type: 'text/csv' }));
    a.download = `oturumlar-${new Date().toISOString().slice(0, 16).replace(/\D/g, '')}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  if (!onay) {
    return (
      <div className="px-5 py-6 space-y-4 text-[14px] leading-relaxed" data-cy="onay">
        <h1 className="text-xl font-bold">Oyunu geliştirmek için oynar mısın?</h1>
        <p>Bu mod, oyunun oyuncuya uyum sağlamasını öğretmek için veri toplar. Aynı senaryoyu 5 kez oyna; her seferinde metni oku ve gerçekten düşündüğün gibi seç. Metni okumadan geçilen oyunlar sayılmaz.</p>
        <p><b>Kaydedilen:</b> seçtiğin seviye, her adımda geçen süre, seçenekler arasında kaç kez gidip geldiğin, tutora kaç mesaj yazdığın ve riskli seçeneği seçip seçmediğin.</p>
        <p><b>Kaydedilmeyen:</b> adın, e-postan, cihaz bilgin, konumun ve tutora yazdığın metin. Kimlikler rastgele üretilir. Kayıt bu tarayıcıda kalır; dosyayı ödev sahibine sen verirsin.</p>
        <button type="button" onClick={katil} className="w-full h-12 rounded-2xl font-bold bg-[#F59E42] text-[#071A2E]">Kabul ediyorum, başla</button>
        {toplam > 0 && <button type="button" onClick={indir} className="w-full h-12 rounded-2xl border border-[#284967]">Kayıtları indir ({toplam} oturum)</button>}
      </div>
    );
  }
  return (
    <div className="px-5 py-3 bg-[#123454] text-[12px] space-y-2" data-cy="veri-seridi">
      <p>Veri toplama modu: bu katılımcı <b>{benim}/5</b> oturum tamamladı. Toplam geçerli <b>{gecerliToplam}</b>.</p>
      {toplam > gecerliToplam && <p>{toplam - gecerliToplam} oyun sayılmadı: kararlar okunamayacak kadar hızlı verildi.</p>}
      <div className="flex gap-4">
        <button type="button" className="underline min-h-8" onClick={indir} disabled={!toplam}>Kayıtları indir</button>
        <button type="button" className="underline min-h-8" onClick={() => { setOnay(false); yenile(); }}>Yeni katılımcı</button>
      </div>
    </div>
  );
};
