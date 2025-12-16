import { useMemo } from "react";
import { Globe2 } from "lucide-react";
import type { GameDomainEntity } from "src/types/game";
import { PROFILE_STRINGS } from "src/lib/profile-strings";

export const InfoItem = ({ label, value }: { label: string; value: string }) => (
    <div className="flex items-center justify-between rounded-xl border border-background-tertiary bg-background-secondary px-4 py-3">
        <span className="text-sm text-text-secondary">{label}</span>
        <span className="text-sm font-medium text-text-primary">{value}</span>
    </div>
);

const GameInfoPanel = ({ game }: { game: GameDomainEntity }) => {
    const stageCount = game.stages?.length ?? 0;
    const actionCount = useMemo(
        () => (game.stages ?? []).reduce((total, stage) => total + (stage.actions?.length ?? 0), 0),
        [game.stages],
    );

    return (
        <div className="space-y-3 rounded-2xl border border-background-tertiary bg-gradient-to-br from-emerald-600/80 to-teal-500/70 p-5 text-white shadow-lg shadow-emerald-900/40">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="text-sm text-white/80">{PROFILE_STRINGS.myGamesDetailPage.infoPanelTitle}</p>
                </div>
                <Globe2 className="h-5 w-5 text-white/80" />
            </div>
            <InfoItem label={PROFILE_STRINGS.myGamesDetailPage.infoPanelStages} value={`${stageCount}`} />
            <InfoItem label={PROFILE_STRINGS.myGamesDetailPage.infoPanelActions} value={`${actionCount}`} />
            <InfoItem
                label={PROFILE_STRINGS.myGamesDetailPage.infoPanelExpectedDuration}
                value={game.expectedDuration ? `${game.expectedDuration} min` : PROFILE_STRINGS.myGamesDetailPage.infoPanelNotSet}
            />
            <InfoItem
                label={PROFILE_STRINGS.myGamesDetailPage.infoPanelMentalDifficulty}
                value={
                    game.mentalDifficulty != null
                        ? `${game.mentalDifficulty}/10`
                        : PROFILE_STRINGS.myGamesDetailPage.infoPanelNotSet
                }
            />
            <InfoItem
                label={PROFILE_STRINGS.myGamesDetailPage.infoPanelPhysicalDifficulty}
                value={
                    game.physicalDifficulty != null
                        ? `${game.physicalDifficulty}/10`
                        : PROFILE_STRINGS.myGamesDetailPage.infoPanelNotSet
                }
            />
        </div>
    );
};

export default GameInfoPanel;
