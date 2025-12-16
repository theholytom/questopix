import { useState } from "react";
import { Link, useParams } from "@tanstack/react-router";
import {
    AlertCircle,
    ArrowLeft,
    BarChart3,
    CheckCircle2,
    Edit3,
    Layers,
    Loader2,
    PauseCircle,
    PlayCircle,
    ShieldOff,
    Timer,
    Users,
} from "lucide-react";
import { Container } from "src/components/ui/Container";
import { useGame } from "src/hooks/useGame";
import { useChangeGameState } from "src/hooks/useChangeGameState";
import PathConstants from "src/routes/PathConstants";
import { myGamesDetailRoute } from "src/routes/router";
import StatCard from "src/components/ui/pages/profile/detail/StatCard";
import TimeRangeSelector from "src/components/ui/pages/profile/detail/TimeRangeSelector";
import GameInfoPanel, { InfoItem } from "src/components/ui/pages/profile/detail/GameInfoPanel";
import ConfirmationDialog from "src/components/ui/pages/profile/detail/ConfirmationDialog";
import { PROFILE_STRINGS } from "src/lib/profile-strings";

const MyGamesDetailPage = () => {
    const { gameId }: { gameId: string } = useParams({ from: myGamesDetailRoute.id });
    const { data: game, isLoading, isError, error, refetch, isFetching } = useGame(gameId);
    const { mutateAsync: changeState, isPending: isUpdatingState } = useChangeGameState();
    const strings = PROFILE_STRINGS.myGamesDetailPage;

    const [timeRange, setTimeRange] = useState("30d");
    const [actionError, setActionError] = useState<string | null>(null);
    const [publishDialogOpen, setPublishDialogOpen] = useState(false);
    const [unpublishDialogOpen, setUnpublishDialogOpen] = useState(false);

    const isPublished = Boolean(game?.isPublished);
    const isPublic = Boolean(game?.isPublic);

    const analyticsCards = [
        {
            label: strings.analyticsCards.plays,
            value: "0",
            icon: <PlayCircle className="h-5 w-5" />,
            hint: strings.analyticsCards.notAvailable,
        },
        {
            label: strings.analyticsCards.downloads,
            value: "0",
            icon: <ArrowLeft className="h-5 w-5 rotate-180" />,
            hint: strings.analyticsCards.comingSoon,
        },
        {
            label: strings.analyticsCards.uniquePlayers,
            value: "0",
            icon: <Users className="h-5 w-5" />,
            hint: strings.analyticsCards.comingSoon,
        },
        {
            label: strings.analyticsCards.completion,
            value: "0%",
            icon: <BarChart3 className="h-5 w-5" />,
            hint: strings.analyticsCards.comingSoon,
        },
        {
            label: strings.analyticsCards.revenue,
            value: "$0.00",
            icon: <ShieldOff className="h-5 w-5" />,
            hint: strings.analyticsCards.notEnabled,
        },
    ];

    const handleStateChange = async (nextPublished: boolean) => {
        setActionError(null);
        const nextPublic = nextPublished ? true : false;
        try {
            await changeState({ gameId, isPublished: nextPublished, isPublic: nextPublic });
            setPublishDialogOpen(false);
            setUnpublishDialogOpen(false);
        } catch (mutationError) {
            const message =
                mutationError instanceof Error ? mutationError.message : strings.actionErrorFallback;
            setActionError(message);
        }
    };

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background-primary text-text-primary">
                <div className="flex items-center gap-3 rounded-xl border border-background-tertiary bg-background-secondary px-5 py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
                    <p>{strings.loading}</p>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background-primary text-text-primary">
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-6 py-5">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 h-5 w-5 text-destructive-foreground" />
                        <div>
                            <p className="text-lg font-semibold">{strings.loadErrorTitle}</p>
                            <p className="text-sm text-text-secondary">{error?.message ?? strings.loadErrorUnknown}</p>
                            <button
                                type="button"
                                onClick={() => refetch()}
                                className="mt-3 text-emerald-400 hover:underline disabled:opacity-60"
                                disabled={isFetching}
                            >
                                {strings.retryLabel}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!game) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background-primary text-text-primary">
                <div className="rounded-xl border border-background-tertiary bg-background-secondary px-6 py-5 text-center">
                    <p className="text-lg font-semibold">{strings.notFoundTitle}</p>
                    <p className="mt-1 text-text-secondary">{strings.notFoundMessage}</p>
                </div>
            </div>
        );
    }

    const description = game.description && game.description.trim().length > 0 ? game.description : strings.descriptionFallback;
    const visibilityLabel = isPublished ? strings.statusPublished : strings.statusDraft;
    const visibilityTone = isPublished ? "bg-emerald-500/20 text-emerald-300" : "bg-background-tertiary text-text-secondary";

    return (
        <div className="min-h-screen bg-background-primary text-text-primary">
            <Container className="py-10 space-y-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-3">
                        <Link
                            to={PathConstants.MY_GAMES}
                            className="inline-flex items-center gap-2 text-sm text-text-secondary transition hover:text-text-primary"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            {strings.backLabel}
                        </Link>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-3xl font-semibold text-text-primary">
                                {game.name || strings.untitledGame}
                            </h1>
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${visibilityTone}`}>{visibilityLabel}</span>
                            <span className="rounded-full bg-background-secondary px-3 py-1 text-xs text-text-secondary">
                                {strings.visibilityLabel}: {isPublic ? strings.visibilityPublic : strings.visibilityPrivate}
                            </span>
                        </div>
                        <p className="max-w-3xl text-text-secondary">{description}</p>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-text-secondary">
                            <span className="inline-flex items-center gap-2 rounded-full bg-background-secondary px-3 py-1">
                                <Timer className="h-4 w-4 text-emerald-400" />
                                {game.expectedDuration ? `${game.expectedDuration} min` : strings.durationFallback}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            to={PathConstants.EDIT_GAME}
                            params={{ gameId }}
                            className="inline-flex items-center gap-2 rounded-lg border border-background-tertiary bg-background-secondary px-4 py-2 text-sm font-semibold text-text-primary transition hover:border-accent-primary"
                        >
                            <Edit3 className="h-4 w-4" />
                            {strings.editCta}
                        </Link>
                        {isPublished ? (
                            <button
                                type="button"
                                onClick={() => setUnpublishDialogOpen(true)}
                                className="inline-flex items-center gap-2 rounded-lg bg-background-secondary px-4 py-2 text-sm font-semibold text-text-primary transition hover:border hover:border-background-tertiary hover:text-white"
                                disabled={isUpdatingState}
                            >
                                <PauseCircle className="h-4 w-4 text-emerald-400" />
                                {strings.unpublishCta}
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setPublishDialogOpen(true)}
                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-900/30 transition hover:bg-emerald-600 disabled:opacity-60"
                                disabled={isUpdatingState}
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                {strings.publishCta}
                            </button>
                        )}
                    </div>
                </div>

                {actionError ? (
                    <div className="flex items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive-foreground">
                        <AlertCircle className="h-4 w-4" />
                        <span>{actionError}</span>
                    </div>
                ) : null}

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <TimeRangeSelector value={timeRange} onChange={setTimeRange} />
                    <span className="text-xs text-text-secondary">
                        {strings.analyticsHelper}
                    </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                    {analyticsCards.map((card) => (
                        <StatCard key={card.label} {...card} tone="muted" />
                    ))}
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2 space-y-4">
                        <div className="rounded-2xl border border-background-tertiary bg-background-secondary p-5">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-text-secondary">{strings.analyticsTrendTitle}</p>
                                    <p className="text-lg font-semibold text-text-primary">{strings.analyticsTrendEmpty}</p>
                                </div>
                                <BarChart3 className="h-5 w-5 text-text-secondary" />
                            </div>
                            <div className="mt-10 flex min-h-[180px] items-center justify-center rounded-xl border border-dashed border-background-tertiary bg-background-primary/40 text-text-secondary">
                                {strings.analyticsTrendPlaceholder}
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <StatCard
                                label={strings.difficultyMental}
                                value={game.mentalDifficulty != null ? `${game.mentalDifficulty}/10` : strings.difficultyNotSet}
                                icon={<Layers className="h-5 w-5" />}
                                hint={strings.difficultyHint}
                                tone="accent"
                            />
                            <StatCard
                                label={strings.difficultyPhysical}
                                value={game.physicalDifficulty != null ? `${game.physicalDifficulty}/10` : strings.difficultyNotSet}
                                icon={<ShieldOff className="h-5 w-5" />}
                                hint={strings.difficultyHint}
                                tone="accent"
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <GameInfoPanel game={game} />
                        <div className="rounded-2xl border border-background-tertiary bg-background-secondary p-5">
                            <div className="flex items-center gap-2 text-text-secondary">
                                <InfoItem
                                    label={strings.visibilityPanelLabel}
                                    value={isPublished ? strings.visibilityPanelLive : strings.visibilityPanelHidden}
                                />
                            </div>
                            <p className="mt-3 text-sm text-text-secondary">
                                {strings.visibilityPanelHelper}
                            </p>
                        </div>
                    </div>
                </div>
            </Container>

            <ConfirmationDialog
                isOpen={publishDialogOpen}
                onOpenChange={setPublishDialogOpen}
                title={strings.dialogs.publishTitle}
                description={strings.dialogs.publishDescription}
                actionLabel={strings.dialogs.publishAction}
                onConfirm={() => handleStateChange(true)}
                isPending={isUpdatingState}
            />

            <ConfirmationDialog
                isOpen={unpublishDialogOpen}
                onOpenChange={setUnpublishDialogOpen}
                title={strings.dialogs.unpublishTitle}
                description={strings.dialogs.unpublishDescription}
                actionLabel={strings.dialogs.unpublishAction}
                actionTone="danger"
                onConfirm={() => handleStateChange(false)}
                isPending={isUpdatingState}
            />
        </div>
    );
};

export default MyGamesDetailPage;
