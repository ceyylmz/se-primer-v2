import React, { useState, useEffect, useRef } from 'react';
import { UserLevel, UserRole, UserGoal, DecisionOption } from './types';
import { DECISIONS, riskyOption } from './data/simulationData';
import { OnboardingScreen } from './components/OnboardingScreen';
import { DecisionScene } from './components/DecisionScene';
import { ResultsScreen } from './components/ResultsScreen';
import { ReviewModal } from './components/ReviewModal';
import { VeriModu } from './components/VeriModu';
import { PariteSayfasi } from './components/PariteSayfasi';
import { Tereddut, type Davranis } from './uyum/davranis.ts';
import { kararVer, onYukle, type Karar } from './uyum/model.ts';
import { oku, yaz, yeniOturum, type Satir } from './uyum/kayit.ts';

const adres = new URLSearchParams(window.location.search);
const VERI_MODU = adres.has('veri');
const EK_SURE = 20;

export default function App() {
  return adres.has('parite') ? <PariteSayfasi /> : <Oyun />;
}

function Oyun() {
  const [screen, setScreen] = useState<'onboarding' | 'decision' | 'results'>('onboarding');

  // Personalization settings
  const [level, setLevel] = useState<UserLevel | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [goal, setGoal] = useState<UserGoal | null>(null);

  // Decision progress
  const [currentDecisionIndex, setCurrentDecisionIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, DecisionOption>>({});
  const [currentChoice, setCurrentChoice] = useState<DecisionOption | null>(null);

  // Timer for experienced mode
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [isReviewOpen, setIsReviewOpen] = useState<boolean>(false);

  // Uyum modeli: davranış sayaçları ve bu sahnenin kararı
  const [uyum, setUyum] = useState<Karar | null>(null);
  const [onay, setOnay] = useState(false);
  const oturum = useRef('');
  const adimBasi = useRef(Date.now());
  const tereddut = useRef(new Tereddut());
  const ipucu = useRef(0);
  const kararSuresi = useRef(0);
  const davranis = useRef<Davranis | null>(null);

  useEffect(() => { if (!VERI_MODU) onYukle(); }, []);

  /** Sahne açılırken, yalnızca önceki adımların davranışıyla çağrılır. */
  const sahneyeGir = (sahne: 1 | 2 | 3, riskli: number) => {
    const d: Davranis = {
      seviye: level === 'experienced' ? 1 : 0, sahne_no: sahne, tekrar_no: Math.min(oku('uyum-tekrar', 0), 5),
      onceki_sure_sn: (Date.now() - adimBasi.current) / 1000, gidip_gelme: tereddut.current.sayi,
      onceki_riskli_sayisi: riskli, ipucu_sayisi: ipucu.current,
    };
    davranis.current = d;
    adimBasi.current = Date.now();
    tereddut.current = new Tereddut();
    setUyum(null);
    // Veri toplarken destek kapalıdır: müdahale, ölçmek istediğimiz davranışı değiştirirdi.
    if (VERI_MODU) return;
    const id = oturum.current;
    void kararVer(d, id).then((k) => {
      if (!k || oturum.current !== id || davranis.current !== d) return;
      setUyum(k);
      if (k.destek && sahne > 1 && d.seviye === 1) setTimeLeft((t) => t + EK_SURE);
    });
  };
  const riskliSayisi = (a: Record<number, DecisionOption>) => DECISIONS.filter((d) => a[d.id] === riskyOption(d)).length;
  const kaydet = (riskli: boolean) => {
    if (!VERI_MODU || !davranis.current) return;
    const satir: Satir = { oturum_id: oturum.current, katilimci_id: oku('uyum-katilimci', ''), davranis: davranis.current, riskli_secti: riskli ? 1 : 0 };
    yaz('uyum-satirlar', [...oku<Satir[]>('uyum-satirlar', []), satir]);
  };
  const bitir = () => { yaz('uyum-tekrar', oku('uyum-tekrar', 0) + 1); setScreen('results'); };

  // Start simulation handler
  const handleStartSimulation = () => {
    if (!level || !role || !goal) return;
    oturum.current = yeniOturum();
    ipucu.current = 0;
    sahneyeGir(1, 0);
    setScreen('decision');
    setCurrentDecisionIndex(0);
    setAnswers({});
    setCurrentChoice(null);
    setTimeLeft(60);
  };

  // 60-second timer logic for Experienced mode
  useEffect(() => {
    if (screen !== 'decision' || level !== 'experienced') return;

    if (timeLeft <= 0) {
      // Timeout reached: fill remaining decisions with risky choices and go to results
      setAnswers((prev) => {
        const updated = { ...prev };
        for (const d of DECISIONS) {
          if (!updated[d.id]) updated[d.id] = riskyOption(d);
        }
        return updated;
      });
      // Süre dolunca yalnızca oyuncunun gördüğü, cevapsız kalan karar riskli sayılıp kaydedilir.
      if (!currentChoice) kaydet(true);
      bitir();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [screen, level, timeLeft]);

  // Choice selected handler
  const handleSelectChoice = (choice: DecisionOption) => {
    const decisionNumber = currentDecisionIndex + 1;
    kararSuresi.current = (Date.now() - adimBasi.current) / 1000;
    kaydet(choice === riskyOption(DECISIONS[currentDecisionIndex]));
    setCurrentChoice(choice);
    setAnswers((prev) => ({
      ...prev,
      [decisionNumber]: choice,
    }));
  };

  // Next decision handler
  const handleNextDecision = () => {
    if (currentDecisionIndex < 2) {
      // Geri bildirimi okuma süresi sayılmaz; yalnızca karar verirken geçen süre.
      adimBasi.current = Date.now() - kararSuresi.current * 1000;
      sahneyeGir((currentDecisionIndex + 2) as 2 | 3, riskliSayisi(answers));
      setCurrentDecisionIndex((prev) => prev + 1);
      setCurrentChoice(null);
    } else {
      bitir();
    }
  };

  // Restart entire simulation
  const handleRestart = () => {
    adimBasi.current = Date.now();
    tereddut.current = new Tereddut();
    setUyum(null);
    setScreen('onboarding');
    setLevel(null);
    setRole(null);
    setGoal(null);
    setCurrentDecisionIndex(0);
    setAnswers({});
    setCurrentChoice(null);
    setTimeLeft(60);
    setIsReviewOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#071A2E] text-[#FFF7E8] flex justify-center items-center sm:py-6 selection:bg-[#F59E42]/30 selection:text-[#FFF7E8]">
      {/* Mobile-first 360 x 800 viewport container */}
      <div className="w-full max-w-[390px] min-h-screen sm:min-h-[800px] sm:max-h-[844px] bg-[#071A2E] sm:border sm:border-[#284967] sm:rounded-[32px] sm:shadow-2xl overflow-y-auto flex flex-col relative">
        {VERI_MODU && screen !== 'decision' && <VeriModu onay={onay} setOnay={(v) => { setOnay(v); adimBasi.current = Date.now(); }} yenile={handleRestart} />}
        {screen === 'onboarding' && (!VERI_MODU || onay) && (
          <OnboardingScreen
            level={level}
            setLevel={(l) => { tereddut.current.bak(l); setLevel(l); }}
            role={role}
            setRole={setRole}
            goal={goal}
            setGoal={setGoal}
            onStart={handleStartSimulation}
          />
        )}

        {screen === 'decision' && level && role && goal && (
          <DecisionScene
            key={currentDecisionIndex}
            decision={DECISIONS[currentDecisionIndex]}
            currentIndex={currentDecisionIndex}
            level={level}
            role={role}
            goal={goal}
            timeLeft={timeLeft}
            uyum={uyum}
            onBak={(o) => { if (!currentChoice) tereddut.current.bak(o); }}
            onIpucu={() => { ipucu.current++; }}
            selectedChoice={currentChoice}
            onSelectChoice={handleSelectChoice}
            onNext={handleNextDecision}
          />
        )}

        {screen === 'results' && level && role && goal && (
          <ResultsScreen
            answers={answers}
            level={level}
            role={role}
            goal={goal}
            onRestart={handleRestart}
            onReviewDecisions={() => setIsReviewOpen(true)}
          />
        )}

        {/* Technical Decision Review Modal */}
        {role && level && (
          <ReviewModal
            isOpen={isReviewOpen}
            onClose={() => setIsReviewOpen(false)}
            answers={answers}
            role={role}
            level={level}
          />
        )}
      </div>
    </div>
  );
}
