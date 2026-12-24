import React from 'react';
import { UserLevel, UserRole, UserGoal } from '../types';
import { BookOpen, Shield, Code, CheckCircle, Clock, Zap, Lock } from 'lucide-react';

interface OnboardingScreenProps {
  level: UserLevel | null;
  setLevel: (lvl: UserLevel) => void;
  role: UserRole | null;
  setRole: (r: UserRole) => void;
  goal: UserGoal | null;
  setGoal: (g: UserGoal) => void;
  onStart: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  level,
  setLevel,
  role,
  setRole,
  goal,
  setGoal,
  onStart,
}) => {
  const isReady = level !== null && role !== null && goal !== null;

  return (
    <div className="flex flex-col min-h-full px-5 py-6">
      {/* App Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-[#0D2742] border border-[#284967] flex items-center justify-center text-[#F59E42]">
          <BookOpen className="w-4 h-4" />
        </div>
        <span className="font-bold text-sm tracking-wide uppercase text-[#FFF7E8]">
          SE Primer
        </span>
      </div>

      {/* Main Title & Subtitle */}
      <div className="mb-6">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0D2742] border border-[#284967] text-[12px] font-medium text-[#F59E42] mb-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#F59E42] animate-pulse" />
          Bir yazılım krizinde nöbetçi sensin
        </div>
        <h1 className="text-2xl font-bold text-[#FFF7E8] tracking-tight leading-tight mb-2">
          Laboratuvar sonuçları karıştı
        </h1>
        <p className="text-[14px] text-[#A9C1D8] leading-relaxed">
          Üç karar ver. Her kararın teknik ve etik sonucunu gör.
        </p>
      </div>

      {/* Form Questions */}
      <div className="space-y-5 flex-1">
        {/* 1. Seviye */}
        <div>
          <label className="block text-[13px] font-semibold text-[#FFF7E8] mb-2">
            1. Seviye
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setLevel('beginner')}
              className={`p-3 rounded-2xl border text-left transition-all ${
                level === 'beginner'
                  ? 'bg-[#0D2742] border-[#F59E42] ring-1 ring-[#F59E42]'
                  : 'bg-[#0D2742]/50 border-[#284967] hover:border-[#A9C1D8]/40'
              }`}
            >
              <div className="text-[14px] font-semibold text-[#FFF7E8] mb-0.5">
                Yeni başladım
              </div>
              <div className="text-[11px] text-[#A9C1D8] leading-snug">
                Süre sınırı yok, kavram açıklamaları ve ipuçları
              </div>
            </button>

            <button
              type="button"
              onClick={() => setLevel('experienced')}
              className={`p-3 rounded-2xl border text-left transition-all ${
                level === 'experienced'
                  ? 'bg-[#0D2742] border-[#F59E42] ring-1 ring-[#F59E42]'
                  : 'bg-[#0D2742]/50 border-[#284967] hover:border-[#A9C1D8]/40'
              }`}
            >
              <div className="text-[14px] font-semibold text-[#FFF7E8] mb-0.5 flex items-center justify-between">
                <span>Deneyimliyim</span>
                <Clock className="w-3.5 h-3.5 text-[#F59E42]" />
              </div>
              <div className="text-[11px] text-[#A9C1D8] leading-snug">
                60 saniyelik sayaç, hızlı ve teknik karar modu
              </div>
            </button>
          </div>
        </div>

        {/* 2. Rol */}
        <div>
          <label className="block text-[13px] font-semibold text-[#FFF7E8] mb-2">
            2. Rol
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'developer' as UserRole, label: 'Yazılım geliştirici', desc: 'Kod & Önbellek' },
              { id: 'qa' as UserRole, label: 'QA mühendisi', desc: 'Test & İzolasyon' },
              { id: 'sre_devops' as UserRole, label: 'SRE–DevOps', desc: 'Kriz & Blast Radius' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                className={`p-2.5 rounded-2xl border text-left transition-all flex flex-col justify-between min-h-[72px] ${
                  role === item.id
                    ? 'bg-[#0D2742] border-[#F59E42] ring-1 ring-[#F59E42]'
                    : 'bg-[#0D2742]/50 border-[#284967] hover:border-[#A9C1D8]/40'
                }`}
              >
                <div className="text-[12px] font-semibold text-[#FFF7E8] leading-tight mb-1">
                  {item.label}
                </div>
                <div className="text-[10px] text-[#A9C1D8]">
                  {item.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Hedef */}
        <div>
          <label className="block text-[13px] font-semibold text-[#FFF7E8] mb-2">
            3. Hedef
          </label>
          <div className="space-y-2">
            {[
              {
                id: 'contain_crisis' as UserGoal,
                label: 'Krizi sınırlandırmak',
                desc: 'Olası zararı hızla durdurmaya ve yayılmayı önlemeye odaklan',
              },
              {
                id: 'safe_release' as UserGoal,
                label: 'Güvenli yayın yapmak',
                desc: 'Hatalı kodu doğru testlerle onaylayıp riski sıfırlayarak yayınla',
              },
              {
                id: 'protect_data' as UserGoal,
                label: 'Veriyi korumak',
                desc: 'Kişisel ve tıbbi verilerin gizliliğini her aşamada savun',
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setGoal(item.id)}
                className={`w-full p-3 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                  goal === item.id
                    ? 'bg-[#0D2742] border-[#F59E42] ring-1 ring-[#F59E42]'
                    : 'bg-[#0D2742]/50 border-[#284967] hover:border-[#A9C1D8]/40'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border mt-0.5 shrink-0 flex items-center justify-center ${
                  goal === item.id ? 'border-[#F59E42] bg-[#F59E42]' : 'border-[#284967]'
                }`}>
                  {goal === item.id && <div className="w-1.5 h-1.5 rounded-full bg-[#071A2E]" />}
                </div>
                <div>
                  <div className="text-[13px] font-semibold text-[#FFF7E8] leading-snug">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-[#A9C1D8] mt-0.5 leading-normal">
                    {item.desc}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Area */}
      <div className="pt-6 mt-auto">
        {level === 'experienced' && (
          <div className="text-center text-[12px] font-medium text-[#F59E42] mb-2.5 flex items-center justify-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Senaryoda 60 saniyen olacak</span>
          </div>
        )}

        <button
          type="button"
          disabled={!isReady}
          onClick={onStart}
          className={`w-full h-12 rounded-2xl font-bold text-[15px] transition-all flex items-center justify-center ${
            isReady
              ? 'bg-[#F59E42] hover:bg-[#E0882E] text-[#071A2E] shadow-lg shadow-[#F59E42]/20'
              : 'bg-[#0D2742] text-[#A9C1D8]/40 border border-[#284967] cursor-not-allowed'
          }`}
        >
          Senaryoyu başlat
        </button>
      </div>
    </div>
  );
};
