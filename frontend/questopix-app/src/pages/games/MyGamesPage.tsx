import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import MyGameCard from "src/components/ui/pages/user/MyGameCard";
import ProfileInfo from "src/components/ui/pages/user/ProfileInfo";
import { Container } from "src/components/ui/Container";
import { useMyGames } from "src/hooks/useMyGames";
import { useUserProfile } from "src/hooks/useUserProfile";
import { PROFILE_STRINGS } from "src/lib/profile-strings";
import PathConstants from "src/routes/PathConstants";

const MyGamesPage = () => {
    const {
        data: games = [],
        isLoading: isLoadingGames,
        isError: isGamesError,
        error: gamesError,
        refetch: refetchGames,
        isFetching: isFetchingGames,
    } = useMyGames();

    const {
        data: profile,
        isLoading: isLoadingProfile,
        isError: isProfileError,
        error: profileError,
        refetch: refetchProfile,
        isFetching: isFetchingProfile,
    } = useUserProfile();

    const hasGames = games.length > 0;

    return (
        <div className="min-h-screen bg-background-primary text-text-primary">
            <Container className="py-10 space-y-10">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <ProfileInfo
                        profile={profile}
                        isLoading={isLoadingProfile}
                        isError={isProfileError}
                        errorMessage={profileError?.message}
                        onRetry={() => refetchProfile()}
                        isRetrying={isFetchingProfile}
                    />

                    <Link
                        to={PathConstants.NEW_GAME}
                        className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-white transition hover:bg-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                        <Plus className="h-4 w-4" />
                        {PROFILE_STRINGS.myGamesPage.newGameCta}
                    </Link>
                </div>

                <div className="space-y-4">
                    <h2 className="text-2xl font-semibold text-text-primary">{PROFILE_STRINGS.myGamesPage.title}</h2>

                    {isLoadingGames ? (
                        <div className="text-text-secondary">{PROFILE_STRINGS.myGamesPage.loading}</div>
                    ) : isGamesError ? (
                        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive-foreground">
                            <p className="font-medium">{PROFILE_STRINGS.myGamesPage.loadErrorTitle}</p>
                            <p className="text-text-secondary">{gamesError?.message}</p>
                            <button
                                type="button"
                                onClick={() => refetchGames()}
                                className="mt-2 text-accent-primary hover:underline disabled:opacity-60"
                                disabled={isFetchingGames}
                            >
                                {PROFILE_STRINGS.myGamesPage.retryLabel}
                            </button>
                        </div>
                    ) : hasGames ? (
                        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {games.map((game) => (
                                <MyGameCard key={game.gameId} game={game} />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-background-tertiary bg-background-secondary px-6 py-8 text-text-secondary">
                            {PROFILE_STRINGS.myGamesPage.emptyMessage}
                        </div>
                    )}
                </div>
            </Container>
        </div>
    );
};

export default MyGamesPage;
