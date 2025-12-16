import { Link } from "@tanstack/react-router";
import { Eye, Pencil } from "lucide-react";
import { Card } from "src/components/ui/Card";
import { PROFILE_STRINGS } from "src/lib/profile-strings";
import PathConstants from "src/routes/PathConstants";
import type { GameDomainEntity } from "src/types/game";

type MyGameCardProps = {
    game: GameDomainEntity;
};

const MyGameCard = ({ game }: MyGameCardProps) => {
    const strings = PROFILE_STRINGS.myGameCard;
    const isPublished = Boolean(game.isPublished);
    const statusLabel = isPublished ? strings.statusPublished : strings.statusDraft;
    const statusClass = isPublished ? "bg-emerald-500 text-white" : "bg-slate-600 text-white";
    const durationLabel =
        game.expectedDuration && String(game.expectedDuration).trim() !== ""
            ? strings.durationValue(game.expectedDuration)
            : strings.noDuration;

    return (
        <Card className="h-full cursor-default overflow-hidden border-background-tertiary bg-background-secondary">
            <div className="relative h-40 bg-background-tertiary flex items-center justify-center">
                {game.coverImage ? (
                    <img src={game.coverImage} alt={game.name} className="h-full w-full object-cover" />
                ) : (
                    <p className="text-text-secondary">{strings.noThumbnail}</p>
                )}
                <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}>
                    {statusLabel}
                </span>
            </div>

            <div className="space-y-3 p-4">
                <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-text-primary">{game.name || strings.untitledGame}</h3>
                    <p className="text-sm text-text-secondary line-clamp-2">
                        {game.description || strings.noDescription}
                    </p>
                </div>

                <div className="flex items-center justify-between text-xs text-text-secondary">
                    <span>{durationLabel}</span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                        to={PathConstants.MY_GAMES_DETAIL}
                        params={{ gameId: game.gameId }}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-background-tertiary px-3 py-2 text-sm text-text-primary transition hover:border hover:border-accent-primary hover:bg-background-tertiary/80"
                    >
                        <Pencil className="h-4 w-4" />
                        {strings.editLabel}
                    </Link>
                    <Link
                        to={PathConstants.EDIT_GAME}
                        params={{ gameId: game.gameId }}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-background-tertiary px-3 py-2 text-sm text-text-primary transition hover:border-accent-primary"
                        aria-label={strings.viewAriaLabel}
                    >
                        <Eye className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </Card>
    );
};

export default MyGameCard;
