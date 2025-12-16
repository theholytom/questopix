import { useQuery } from "@tanstack/react-query";
import { getUserProfile, type UserProfile } from "src/lib/api/profile";

export const USER_PROFILE_QUERY_KEY = ["user", "profile"] as const;

export const useUserProfile = () =>
    useQuery<UserProfile, Error>({
        queryKey: USER_PROFILE_QUERY_KEY,
        queryFn: getUserProfile,
        staleTime: 1000 * 5, // 5 seconds
    });
