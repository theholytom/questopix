import config from "src/lib/config";
import { getToken } from "src/lib/api/games";
import { getKeycloak } from "src/utils/keycloak";

export type UserProfile = {
    email?: string | null;
    username?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    name?: string | null;
};

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : undefined;

const pickString = (keys: string[], sources: Array<Record<string, unknown> | undefined>): string | null => {
    for (const source of sources) {
        if (!source) continue;

        for (const key of keys) {
            const value = source[key];
            if (typeof value === "string") {
                const trimmed = value.trim();
                if (trimmed.length > 0) {
                    return trimmed;
                }
            }
        }
    }

    return null;
};

export const getUserProfile = async (): Promise<UserProfile> => {
    const token = await getToken();

    const response = await fetch(`${config.apiBaseUrl}/profile`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch profile.");
    }

    const data: Record<string, unknown> = await response.json();
    const responseData = asRecord((data as { data?: unknown }).data);
    const responseUser = asRecord((data as { user?: unknown }).user);
    const responseProfile = asRecord((data as { profile?: unknown }).profile);

    const keycloak = getKeycloak();
    const tokenPayload = (asRecord(keycloak.tokenParsed) ?? asRecord(keycloak.idTokenParsed)) ?? {};

    const sources = [data, responseData, responseUser, responseProfile, tokenPayload];

    const email = pickString(["email", "userEmail", "user_email", "emailAddress", "email_address"], sources);

    const username = pickString(
        ["username", "preferred_username", "userName", "user_name", "nickname"],
        sources,
    );

    const firstName = pickString(
        ["first_name", "firstName", "given_name", "givenName"],
        sources,
    );

    const lastName = pickString(
        ["last_name", "lastName", "family_name", "familyName"],
        sources,
    );

    const name = username

    return {
        email,
        username,
        firstName,
        lastName,
        name,
    };
};
