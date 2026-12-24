import React, { useEffect, useState } from 'react';
import parite from '../../tests/parite.json';
import { olasilik, type Karar } from '../uyum/model.ts';

/** Diferansiyel test sayfası (/?parite=1): oyundaki çıkarım kodu, Python'un referans girdileriyle. */
export const PariteSayfasi: React.FC = () => {
  const [sonuc, setSonuc] = useState<Karar[] | null>(null);
  const [hata, setHata] = useState('');
  useEffect(() => { Promise.all(parite.ornekler.map((o) => olasilik(o.girdi))).then(setSonuc, (e) => setHata(String(e))); }, []);
  return (
    <main className="max-w-xl mx-auto p-6 text-[14px]">
      <h1 className="text-xl font-bold mb-2">Parite testi</h1>
      <p className="mb-4 text-[#A9C1D8]">Aynı model, aynı girdi: Python ve bu tarayıcı. İzin verilen fark {parite.tolerans}.</p>
      {hata && <p data-cy="hata">{hata}</p>}
      {sonuc && (
        <table className="w-full text-left tabular-nums">
          <thead><tr><th>#</th><th>Python</th><th>Tarayıcı</th><th>Fark</th></tr></thead>
          <tbody>
            {sonuc.map((k, i) => {
              const beklenen = parite.ornekler[i]!.p;
              return <tr key={i} data-cy="ornek"><td>{i + 1}</td><td>{beklenen.toFixed(8)}</td><td data-cy="p">{k.p.toFixed(8)}</td><td>{Math.abs(k.p - beklenen).toExponential(1)}</td></tr>;
            })}
          </tbody>
        </table>
      )}
    </main>
  );
};
