import React, { useState } from 'react';
import { DecisionData, DecisionOption, TutorReply, UserLevel, UserRole, UserGoal } from '../types';
import { 
  BookOpen, 
  Clock, 
  HelpCircle, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  ChevronDown, 
  ChevronUp,
  Send,
  Info
} from 'lucide-react';
import type { Karar } from '../uyum/model.ts';

interface DecisionSceneProps {
  decision: DecisionData;
  currentIndex: number; // 0, 1, 2
  level: UserLevel;
  role: UserRole;
  goal: UserGoal;
  timeLeft: number;
  selectedChoice: DecisionOption | null;
  uyum: Karar | null;
  onBak: (secenek: DecisionOption) => void;
  onIpucu: () => void;
  onSelectChoice: (choice: DecisionOption) => void;
  onNext: () => void;
}

export const DecisionScene: React.FC<DecisionSceneProps> = ({
  decision,
  currentIndex,
  level,
  role,
  goal,
  timeLeft,
  selectedChoice,
  uyum,
  onBak,
  onIpucu,
  onSelectChoice,
  onNext,
}) => {
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [userTutorQuery, setUserTutorQuery] = useState('');
  const [asked, setAsked] = useState<string | null>(null);
  const [answer, setAnswer] = useState<TutorReply | null>(null);
  const [isAsking, setIsAsking] = useState(false);

  const decisionNumber = currentIndex + 1; // 1, 2, 3
  const isExperienced = level === 'experienced';
  const anlatim: UserLevel = uyum?.destek ? 'beginner' : level;

  // Yanıtı sunucudaki Gemini tutoru yazar. Sunucuya ulaşılamazsa hazır soru gösterilir.
  const handleAskTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    const message = userTutorQuery.trim();
    if (!message || isAsking) return;
    onIpucu();
    setIsAsking(true);
    setAsked(message);
    setUserTutorQuery('');
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decisionId: decision.id, level, role, message }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setAnswer((await res.json()) as TutorReply);
    } catch {
      setAnswer({ reply: decision.tutorQuestions[0], source: 'hazir' });
    } finally {
      setIsAsking(false);
    }
  };

  const choiceData = selectedChoice ? decision.choices[selectedChoice] : null;
  const feedbackData = selectedChoice ? decision.feedback[selectedChoice] : null;

  return (
    <div className="flex flex-col min-h-full">
      {/* Top Bar */}
      <header className="px-5 py-3.5 border-b border-[#284967] flex items-center justify-between bg-[#071A2E] sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#0D2742] border border-[#284967] flex items-center justify-center text-[#F59E42]">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-[13px] tracking-wider uppercase text-[#FFF7E8]">
            SE Primer
          </span>
        </div>

        {/* Right Info: Countdown (if experienced) or Decision Counter */}
        <div className="flex items-center gap-3">
          {isExperienced && (
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-mono tabular-nums font-bold border transition-colors ${
                timeLeft <= 10
                  ? 'bg-[#FF6B6B]/20 text-[#FF6B6B] border-[#FF6B6B] animate-pulse'
                  : timeLeft <= 30
                  ? 'bg-[#F59E42]/20 text-[#F59E42] border-[#F59E42]'
                  : 'bg-[#0D2742] text-[#A9C1D8] border-[#284967]'
              }`}
              aria-live="polite"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{timeLeft}s</span>
            </div>
          )}

          <div className="text-[12px] font-semibold text-[#A9C1D8]">
            Karar {decisionNumber} / 3
          </div>
        </div>
      </header>

      {/* 3-segment Progress Bar */}
      <div className="px-5 pt-3 pb-1">
        <div className="grid grid-cols-3 gap-1.5 h-1.5">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className={`rounded-full transition-colors ${
                idx < decisionNumber
                  ? 'bg-[#F59E42]'
                  : 'bg-[#284967]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="px-5 py-4 flex-1 flex flex-col space-y-4">
        {/* Incident Time & Label */}
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#0D2742] border border-[#284967] text-[#54B3FF]">
            09.10 · Veri güvenliği olayı
          </span>
          <span className="text-[11px] text-[#A9C1D8]">Hasta Portalı</span>
        </div>

        {/* Scenario Narrative Box */}
        <div className="p-3.5 rounded-2xl bg-[#0D2742] border border-[#284967] text-[13px] text-[#FFF7E8] leading-relaxed">
          <p className="font-medium text-[#FFF7E8] mb-1">
            Üç kullanıcı, kendilerine ait olmayan laboratuvar sonuçlarını gördüğünü bildirdi.
          </p>
          <p className="text-[12px] text-[#A9C1D8]">
            Sorun yalnızca sonuç ekranında. Kaynak sistemdeki kayıtlar doğru; gece yapılan sürüm önbellek anahtarında hasta kimliğini atlamış.
          </p>
        </div>

        {/* Beginner Concept Pill (Only for "Yeni başladım") */}
        {!isExperienced && (
          <div className="p-3 rounded-2xl bg-[#123454]/60 border border-[#284967] text-[12px]">
            <div className="font-semibold text-[#54B3FF] flex items-center gap-1.5 mb-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{decision.conceptTitle}</span>
            </div>
            <p className="text-[#A9C1D8] leading-snug">
              {decision.conceptDescription}
            </p>
          </div>
        )}

        {/* Decision Question */}
        <div>
          <div className="text-[11px] uppercase tracking-wider text-[#F59E42] font-semibold mb-1">
            {decision.phaseTitle}
          </div>
          <h2 className="text-[17px] font-bold text-[#FFF7E8] leading-snug">
            {decision.question}
          </h2>
        </div>

        {/* Uyum modeli desteği: cevabı söylemez, iki bedeli de tarttırır */}
        {uyum?.destek && (
          <div className="p-3 rounded-2xl border border-[#F59E42]/60 bg-[#0D2742] text-[13px]" data-cy="destek">
            <p className="font-semibold text-[#F59E42] mb-1">Seçmeden önce bir dakika</p>
            <p>İki yolun da bir bedeli var. Bu bedeli kim öder ve hangisi sonradan geri alınabilir?</p>
            {isExperienced && currentIndex > 0 && <p className="mt-1 text-[#A9C1D8]">Sana 20 saniye eklendi.</p>}
          </div>
        )}

        {/* Choice Cards (A and B) */}
        <div className="space-y-2.5">
          {(['A', 'B'] as DecisionOption[]).map((opt) => {
            const item = decision.choices[opt];
            const isSelected = selectedChoice === opt;

            return (
              <button
                key={opt}
                type="button"
                disabled={selectedChoice !== null}
                onPointerEnter={() => onBak(opt)}
                onFocus={() => onBak(opt)}
                onClick={() => onSelectChoice(opt)}
                className={`w-full p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                  isSelected
                    ? 'bg-[#0D2742] border-[#F59E42] ring-1 ring-[#F59E42] shadow-md shadow-[#F59E42]/10'
                    : selectedChoice !== null
                    ? 'bg-[#0D2742]/40 border-[#284967] opacity-60'
                    : 'bg-[#0D2742] border-[#284967] hover:border-[#A9C1D8]/50 active:scale-[0.99]'
                }`}
              >
                {/* Option Letter Badge */}
                <div
                  className={`w-8 h-8 rounded-xl border flex items-center justify-center font-bold text-[14px] shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-[#F59E42] text-[#071A2E] border-[#F59E42]'
                      : 'bg-[#071A2E] text-[#FFF7E8] border-[#284967]'
                  }`}
                >
                  {opt}
                </div>

                <div className="flex-1">
                  <div className="text-[14px] font-bold text-[#FFF7E8] leading-snug mb-1">
                    {item.label}
                  </div>
                  <div className="text-[12px] text-[#A9C1D8] leading-relaxed">
                    {item.description}
                  </div>
                </div>

                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-[#F59E42] text-[#071A2E] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* AI Tutor Section */}
        <div className="pt-1">
          {!isTutorOpen ? (
            <button
              type="button"
              onClick={() => setIsTutorOpen(true)}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#54B3FF] hover:text-[#54B3FF]/80 py-1 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#54B3FF]" />
              <span>Bir ipucu iste (AI Tutor)</span>
            </button>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#0D2742] border border-[#54B3FF]/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#54B3FF]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Tutor (Sokratik Rehber)</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTutorOpen(false)}
                  className="text-[11px] text-[#A9C1D8] hover:text-[#FFF7E8]"
                >
                  Kapat
                </button>
              </div>

              {/* Tutor yanıtı */}
              <div className="text-[12px] text-[#FFF7E8] leading-relaxed bg-[#071A2E]/80 p-3 rounded-xl border border-[#284967]" aria-live="polite">
                <p className="text-[#A9C1D8] mb-1 text-[11px]">
                  {asked ? `Sen: ${asked}` : 'Düşünmen için bir soru:'}
                </p>
                <p className="font-medium text-[#FFF7E8]" data-cy="tutor-reply">
                  {isAsking ? 'Tutor düşünüyor…' : answer?.reply ?? decision.tutorQuestions[0]}
                </p>
                {!isAsking && answer && (
                  <p className="mt-2 text-[11px] text-[#A9C1D8]" data-cy="tutor-source">
                    {answer.source === 'gemini' ? 'Yanıtı yapay zekâ (Gemini) yazdı' : 'Yapay zekâya ulaşılamadı, hazır soru gösteriliyor'}
                  </p>
                )}
              </div>

              {/* Tutor Ask Question Form */}
              <form onSubmit={handleAskTutor} className="flex gap-1.5">
                <input
                  type="text"
                  value={userTutorQuery}
                  onChange={(e) => setUserTutorQuery(e.target.value)}
                  placeholder="Tutor'a ne düşündüğünü yaz"
                  aria-label="Tutor'a mesaj"
                  maxLength={300}
                  className="flex-1 bg-[#071A2E] border border-[#284967] rounded-xl px-3 py-1.5 text-[12px] text-[#FFF7E8] placeholder:text-[#A9C1D8]/50 focus:outline-none focus:border-[#54B3FF]"
                />
                <button
                  type="submit"
                  disabled={!userTutorQuery.trim() || isAsking}
                  aria-label="Gönder"
                  className="px-3 bg-[#54B3FF] hover:bg-[#54B3FF]/90 text-[#071A2E] rounded-xl text-[12px] font-bold flex items-center justify-center disabled:opacity-40"
                >
                  <Send className="w-3 h-3" />
                </button>
              </form>
            </div>
          )}
        </div>

        {uyum && (
          <p className="text-[11px] text-[#A9C1D8]" data-cy="uyum" data-destek={uyum.destek} data-p={uyum.p.toFixed(6)}>
            Uyum modeli v{uyum.surum}: destek ihtiyacı %{Math.round(uyum.p * 100)}{uyum.destek ? ', destek açıldı' : ''}
          </p>
        )}

        {/* Feedback Area (Shown after a choice is selected) */}
        {selectedChoice && feedbackData && choiceData && (
          <div className="pt-2 pb-6 space-y-3 animate-fade-in">
            <div
              className={`p-4 rounded-2xl border ${
                choiceData.isSafe
                  ? 'bg-[#0D2742] border-[#42D392]/60'
                  : 'bg-[#0D2742] border-[#FF6B6B]/60'
              }`}
            >
              {/* Feedback Status Header */}
              <div className="flex items-center gap-2 mb-3">
                {choiceData.isSafe ? (
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#42D392]/20 text-[#42D392] border border-[#42D392]/40">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Güvenli Müdahale
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FF6B6B]/20 text-[#FF6B6B] border border-[#FF6B6B]/40">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Riskli Seçim
                  </span>
                )}
                <span className="text-[12px] text-[#A9C1D8] font-mono">
                  {selectedChoice} seçeneği
                </span>
              </div>

              {/* Ne oldu? (Level specific: beginner vs experienced) */}
              <div className="mb-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#A9C1D8] mb-1 flex items-center justify-between">
                  <span>Ne oldu?</span>
                  <span className="text-[10px] font-mono text-[#A9C1D8]/70 normal-case">
                    {anlatim === 'beginner' ? 'Sade açıklama' : 'Teknik özet'}
                  </span>
                </div>
                <div className="text-[13px] text-[#FFF7E8] leading-relaxed">
                  {feedbackData.whatHappened[anlatim]}
                </div>
              </div>

              {/* Neden? (Tailored by Role & Level) */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#A9C1D8] mb-1 flex items-center justify-between">
                  <span>Neden?</span>
                  <span className="text-[10px] font-mono text-[#F59E42] normal-case">
                    {role === 'developer'
                      ? 'Önbellek anahtarı & kullanıcı bağlamı'
                      : role === 'qa'
                      ? 'İki sentetik hasta ile izolasyon testi'
                      : 'Olay etkisini sınırlandırma & kontrollü açılış'}
                  </span>
                </div>
                <div className="text-[13px] text-[#FFF7E8] leading-relaxed">
                  {feedbackData.why[anlatim][role]}
                </div>
              </div>
            </div>

            {/* Next Action Button */}
            <button
              type="button"
              onClick={onNext}
              className="w-full h-12 rounded-2xl font-bold text-[15px] bg-[#F59E42] hover:bg-[#E0882E] text-[#071A2E] shadow-lg shadow-[#F59E42]/20 transition-all flex items-center justify-center gap-2"
            >
              <span>{currentIndex < 2 ? 'Sonraki karara geç' : 'Sonuçları gör'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
