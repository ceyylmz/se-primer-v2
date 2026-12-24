import React from 'react';
import { DecisionOption, UserGoal, UserRole, UserLevel } from '../types';
import { DECISIONS, GOAL_LEARNING_NOTES, isSafeChoice, riskyOption } from '../data/simulationData';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  BookOpen, 
  ListChecks, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface ResultsScreenProps {
  answers: Record<number, DecisionOption>;
  level: UserLevel;
  role: UserRole;
  goal: UserGoal;
  onRestart: () => void;
  onReviewDecisions: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  answers,
  level,
  role,
  goal,
  onRestart,
  onReviewDecisions,
}) => {
  // Deterministic result calculation:
  // Good ending ONLY if all three decisions are safe
  const safe = (id: 1 | 2 | 3) => !!answers[id] && isSafeChoice(DECISIONS[id - 1], answers[id]);
  const isGoodEnding = safe(1) && safe(2) && safe(3);

  // Construct dynamic summary for risky ending
  const getRiskySummary = () => {
    const riskyDecisions: string[] = [];
    if (!safe(1)) {
      riskyDecisions.push('1. kararda ekranı açık tutarak yeni veri sızıntılarına yol açtın');
    }
    if (!safe(2)) {
      riskyDecisions.push('2. kararda tek hesapla test yaparak önbellek izolasyonunu doğrulamadan yayımladın');
    }
    if (!safe(3)) {
      riskyDecisions.push('3. kararda kurgusal hasta verisini maskelemeden genel kanalda paylaştın');
    }
    return `Kişisel veri gösterimi devam etti veya gereksiz kişilere açıldı: ${riskyDecisions.join('; ')}.`;
  };

  const getDecisionResultText = (decId: 1 | 2 | 3, isSafe: boolean) => {
    if (decId === 1) {
      return isSafe
        ? 'Sonuç ekranı geçici olarak kapatılarak veri sızıntısı derhal sınırlandırıldı.'
        : 'Ekran açık bırakılarak 12 yeni kullanıcının yanlış veriyi görmesine yol açıldı.';
    }
    if (decId === 2) {
      return isSafe
        ? 'İki sentetik hastayla çoklu oturum izolasyonu başarıyla kanıtlandı.'
        : 'Tek hesapla yapılan test önbelleğin hesaplar arası veri taşımasını denetlemedi.';
    }
    if (decId === 3) {
      return isSafe
        ? 'Teknik kanıt maskelendi ve yalnızca yetkili olay kanalında paylaşıldı.'
        : 'Maskelenmemiş görsel genel kanalda paylaşılarak yetkisiz personele açıldı.';
    }
    return '';
  };

  return (
    <div className="flex flex-col min-h-full px-5 py-6">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#0D2742] border border-[#284967] flex items-center justify-center text-[#F59E42]">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-[13px] tracking-wider uppercase text-[#FFF7E8]">
            SE Primer
          </span>
        </div>
        <span className="text-[12px] text-[#A9C1D8] font-mono">
          Simülasyon Tamamlandı
        </span>
      </div>

      {/* Main Ending Hero Banner */}
      <div
        className={`p-5 rounded-2xl border mb-5 text-center ${
          isGoodEnding
            ? 'bg-[#0D2742] border-[#42D392]/60 shadow-lg shadow-[#42D392]/10'
            : 'bg-[#0D2742] border-[#FF6B6B]/60 shadow-lg shadow-[#FF6B6B]/10'
        }`}
      >
        {/* Status Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-3">
          {isGoodEnding ? (
            <span className="bg-[#42D392]/20 text-[#42D392] border border-[#42D392]/40 px-3 py-1 rounded-full flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              Güvenli son
            </span>
          ) : (
            <span className="bg-[#FF6B6B]/20 text-[#FF6B6B] border border-[#FF6B6B]/40 px-3 py-1 rounded-full flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              Riskli son
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-xl font-bold text-[#FFF7E8] mb-2 leading-tight">
          {isGoodEnding ? 'Sonuçlar yeniden güvende' : 'Olayın etkisi büyüdü'}
        </h1>

        {/* Narrative Summary */}
        <p className="text-[13px] text-[#A9C1D8] leading-relaxed max-w-xs mx-auto">
          {isGoodEnding
            ? 'Erişimi durdurdun, iki sentetik hastayla izolasyonu doğruladın ve olay kanıtını güvenli paylaştın.'
            : getRiskySummary()}
        </p>
      </div>

      {/* 3 Decision Summary Rows */}
      <div className="space-y-2.5 mb-5">
        <h2 className="text-[12px] font-bold uppercase tracking-wider text-[#A9C1D8]">
          Karar Özeti (3 / 3)
        </h2>

        {DECISIONS.map((dec) => {
          const userChoice = answers[dec.id] || riskyOption(dec);
          const isSafe = isSafeChoice(dec, userChoice);

          return (
            <div
              key={dec.id}
              className="p-3.5 rounded-2xl bg-[#0D2742] border border-[#284967] flex items-start gap-3"
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isSafe
                    ? 'bg-[#42D392]/20 text-[#42D392] border border-[#42D392]/40'
                    : 'bg-[#FF6B6B]/20 text-[#FF6B6B] border border-[#FF6B6B]/40'
                }`}
              >
                {isSafe ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <span className="text-[13px] font-bold text-[#FFF7E8]">
                    {dec.id}. {dec.phaseTitle}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${
                      isSafe ? 'text-[#42D392]' : 'text-[#FF6B6B]'
                    }`}
                  >
                    Seçim: {userChoice}
                  </span>
                </div>
                <p className="text-[12px] text-[#A9C1D8] leading-snug">
                  {getDecisionResultText(dec.id, isSafe)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Goal Learning Note */}
      <div className="p-4 rounded-2xl bg-[#123454]/60 border border-[#284967] mb-6">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#F59E42] mb-1 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Öğrenme Notu</span>
          </div>
          <span className="text-[10px] font-mono text-[#A9C1D8]">
            {role === 'developer' ? 'Geliştirici' : role === 'qa' ? 'QA' : 'SRE-DevOps'} · {level === 'beginner' ? 'Yeni başladım' : 'Deneyimliyim'}
          </span>
        </div>
        <div className="text-[12px] font-semibold text-[#54B3FF] mb-1">
          {GOAL_LEARNING_NOTES[goal].title}
        </div>
        <p className="text-[13px] text-[#FFF7E8] leading-relaxed">
          {GOAL_LEARNING_NOTES[goal].note}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5 mt-auto pt-2">
        <button
          type="button"
          onClick={onRestart}
          className="w-full h-12 rounded-2xl font-bold text-[15px] bg-[#F59E42] hover:bg-[#E0882E] text-[#071A2E] shadow-lg shadow-[#F59E42]/20 transition-all flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Yeniden oyna</span>
        </button>

        <button
          type="button"
          onClick={onReviewDecisions}
          className="w-full h-12 rounded-2xl font-semibold text-[14px] bg-[#0D2742] hover:bg-[#123454] border border-[#284967] text-[#FFF7E8] transition-colors flex items-center justify-center gap-2"
        >
          <ListChecks className="w-4 h-4 text-[#A9C1D8]" />
          <span>Kararları incele</span>
        </button>
      </div>
    </div>
  );
};
