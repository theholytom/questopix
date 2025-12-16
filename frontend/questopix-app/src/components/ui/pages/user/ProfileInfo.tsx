import InfoField from "src/components/ui/pages/user/InfoField";
import type { UserProfile } from "src/lib/api/profile";

type ProfileInfoProps = {
    profile?: UserProfile;
    isLoading?: boolean;
    isError?: boolean;
    errorMessage?: string;
    onRetry?: () => void;
    isRetrying?: boolean;
};

const ProfileInfo = ({
    profile,
    isLoading,
    isError,
    errorMessage,
    onRetry,
    isRetrying,
}: ProfileInfoProps) => {
    const emailValue = isLoading ? "Loading..." : profile?.email ?? "Unknown email";
    const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(" ");
    const nameValue =
        isLoading && !profile
            ? "Loading..."
            : profile?.name ?? (fullName || profile?.username || "Unknown user");

    return (
        <div className="w-full max-w-xl space-y-4">
            <h2 className="text-2xl font-semibold text-text-primary">My info</h2>
            <div className="space-y-4">
                <InfoField label="Email" value={emailValue} isLoading={isLoading} />
                <InfoField label="Name" value={nameValue} isLoading={isLoading} />
            </div>

            {isError ? (
                <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive-foreground">
                    <p className="font-medium">Unable to load profile.</p>
                    <p className="text-text-secondary">{errorMessage}</p>
                    {onRetry ? (
                        <button
                            type="button"
                            onClick={() => onRetry()}
                            className="mt-2 text-accent-primary hover:underline disabled:opacity-60"
                            disabled={isRetrying}
                        >
                            Retry
                        </button>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
};

export default ProfileInfo;
