import React from 'react';
import { DecisionOption, UserRole, UserLevel } from '../types';
import { DECISIONS, isSafeChoice, riskyOption } from '../data/simulationData';
import { X, CheckCircle2, AlertTriangle, BookOpen, ShieldCheck } from 'lucide-react';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  answers: Record<number, DecisionOption>;
  role: UserRole;
  level: UserLevel;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  answers,
  role,
  level,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#071A2E] border border-[#284967] rounded-3xl w-full max-w-[360px] max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#284967] flex items-center justify-between bg-[#0D2742]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#F59E42]" />
            <h3 className="font-bold text-[14px] text-[#FFF7E8]">
              Kararların Teknik İncelemesi
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#071A2E] border border-[#284967] flex items-center justify-center text-[#A9C1D8] hover:text-[#FFF7E8]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 text-[13px]">
          {DECISIONS.map((dec) => {
            const userChoice = answers[dec.id] || riskyOption(dec);
            const isUserSafe = isSafeChoice(dec, userChoice);
            const riskyId = riskyOption(dec);
            const safeId: DecisionOption = riskyId === 'A' ? 'B' : 'A';

            return (
              <div
                key={dec.id}
                className="p-4 rounded-2xl bg-[#0D2742] border border-[#284967] space-y-3"
              >
                {/* Decision Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#F59E42] uppercase tracking-wider">
                      Karar {dec.id} · {dec.phaseTitle}
                    </span>
                    <h4 className="font-bold text-[14px] text-[#FFF7E8] leading-snug mt-0.5">
                      {dec.question}
                    </h4>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isUserSafe
                        ? 'bg-[#42D392]/20 text-[#42D392] border border-[#42D392]/40'
                        : 'bg-[#FF6B6B]/20 text-[#FF6B6B] border border-[#FF6B6B]/40'
                    }`}
                  >
                    Seçimin: {userChoice}
                  </span>
                </div>

                {/* Concept box */}
                <div className="p-2.5 rounded-xl bg-[#071A2E] border border-[#284967] text-[11px] text-[#A9C1D8] leading-relaxed">
                  <span className="font-semibold text-[#54B3FF]">
                    {dec.conceptTitle}:{' '}
                  </span>
                  {dec.conceptDescription}
                </div>

                {/* Safe option */}
                <div className="p-2.5 rounded-xl bg-[#071A2E]/60 border border-[#42D392]/30 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#42D392]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Seçenek {safeId} (Güvenli Yol): {dec.choices[safeId].label}</span>
                  </div>
                  <p className="text-[11px] text-[#A9C1D8] leading-relaxed">
                    {dec.feedback[safeId].why[level][role]}
                  </p>
                </div>

                {/* Risky option */}
                <div className="p-2.5 rounded-xl bg-[#071A2E]/60 border border-[#FF6B6B]/30 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FF6B6B]">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Seçenek {riskyId} (Riskli Yol): {dec.choices[riskyId].label}</span>
                  </div>
                  <p className="text-[11px] text-[#A9C1D8] leading-relaxed">
                    {dec.feedback[riskyId].why[level][role]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#284967] bg-[#0D2742]">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 rounded-2xl font-bold text-[14px] bg-[#F59E42] hover:bg-[#E0882E] text-[#071A2E] transition-all"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
