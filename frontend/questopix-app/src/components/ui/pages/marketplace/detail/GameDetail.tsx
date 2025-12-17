import { useState } from "react";
import { Brain, Clock, Download, Dumbbell, Layers } from "lucide-react";
import { Tag } from "src/components/ui/Tag";
import { MARKETPLACE_STRINGS } from "src/lib/marketplace-strings";
import { formatDuration, formatMentalDifficulty, formatPhysicalDifficulty } from "src/lib/utils/marketplaceUtils";
import { downloadGameZip } from "src/lib/utils/gameExportUtils";
import { getMarketplaceGame } from "src/lib/api/games";
import type { GameDomainEntity } from "src/types/game";

type GameDetailProps = {
    game: GameDomainEntity;
    description: string;
};

const GameDetail = ({ game, description }: GameDetailProps) => {
    const [isDownloading, setIsDownloading] = useState(false);

    const creatorLabel = game.creatorUsername
        ? `${MARKETPLACE_STRINGS.detail.createdByPrefix} ${game.creatorUsername}`
        : MARKETPLACE_STRINGS.detail.communityQuest;

    const handleDownload = async () => {
        try {
            setIsDownloading(true);

            // Fetch the full game data including stages
            const fullGame = await getMarketplaceGame(game.gameId);
            const coverImage = game.coverImage;
            console.log("Cover Image URL:", coverImage);

            // Generate and download the zip
            await downloadGameZip(fullGame, coverImage ?? undefined);
        } catch (error) {
            console.error("Failed to download game:", error);
            alert("Failed to download game. Please try again.");
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="space-y-10">
            <div className="space-y-2 text-left">
                <h1 className="text-3xl font-semibold md:text-4xl">{game.name}</h1>
                <p className="text-text-secondary">{creatorLabel}</p>
            </div>

            <div className="flex flex-wrap justify-start gap-3">
                <Tag className="flex items-center gap-2 bg-background-tertiary/60 text-text-primary">
                    <Clock className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                    <span>{formatDuration(game.expectedDuration ?? null)}</span>
                </Tag>
                <Tag className="flex items-center gap-2 bg-background-tertiary/60 text-text-primary">
                    <Brain className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                    <span>{formatMentalDifficulty(game.mentalDifficulty ?? null)}</span>
                </Tag>
                <Tag className="flex items-center gap-2 bg-background-tertiary/60 text-text-primary">
                    <Dumbbell className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                    <span>{formatPhysicalDifficulty(game.physicalDifficulty ?? null)}</span>
                </Tag>
                {game.stages ? (
                    <Tag className="flex items-center gap-2 bg-background-tertiary/60 text-text-primary">
                        <Layers className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                        <span>{MARKETPLACE_STRINGS.detail.stageLabel(game.stages.length)}</span>
                    </Tag>
                ) : null}
            </div>

            <div className="space-y-3 text-text-secondary md:text-base">
                <p className="leading-relaxed">{description}</p>
            </div>

            <div className="flex justify-center pt-2">
                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="inline-flex min-w-[220px] items-center justify-center gap-3 rounded-md bg-gradient-to-r from-emerald-500 to-emerald-600 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-emerald-800/30 transition hover:-translate-y-[1px] hover:shadow-emerald-800/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E293B] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Download className="h-5 w-5" aria-hidden="true" />
                    {isDownloading ? "Downloading..." : MARKETPLACE_STRINGS.detail.downloadLabel}
                </button>
            </div>
        </div>
    );
};

export default GameDetail;
