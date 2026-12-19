import { CheckCircle2, Target } from 'lucide-react';
import { LessonMission } from '../../types/curriculum';

interface MissionBannerProps {
  mission: LessonMission;
  achieved: boolean;
}

export function MissionBanner({ mission, achieved }: MissionBannerProps) {
  return (
    <div
      className={`my-6 border-l-2 py-1 pl-4 text-sm transition-colors ${
        achieved ? 'border-[#1A1918]' : 'border-[#E6E2DA]'
      }`}
    >
      <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#1A1918]">
        {achieved ? (
          <>
            <CheckCircle2 className="h-3.5 w-3.5 text-[#1A1918]" />
            <span>Missão concluída</span>
          </>
        ) : (
          <>
            <Target className="h-3.5 w-3.5 text-[#625E57]" />
            <span className="text-[#625E57]">Missão prática</span>
          </>
        )}
      </div>
      <p className="leading-[1.68] text-[#1A1918]">{mission.objective}</p>
    </div>
  );
}
