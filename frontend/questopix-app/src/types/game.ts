export const STAGE_TYPES = ["FIND_PLACE", "MISSION", "QUIZ"] as const;
export type StageType = (typeof STAGE_TYPES)[number];

export const ACTION_TYPES = ["TEXT",
    "IMAGE",
    "BUTTON",
    "QUESTION",
    "MULTICHOICE",
    "TAKE_PICTURE",
    "DISTANCE"
] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

export type ActionDomainEntity = {
    actionId: number | null;
    content: string;
    scoreChange: number | null;
    actionType: ActionType | null;
    order: number | null;
};

export type LocationDomainEntity = {
    locationId: number | null;
    description: string;
    coordinates: CoordinateDomainEntity[];
};

export type CoordinateDomainEntity = {
    coordId: number| null;
    latitude: number;
    longitude: number;
}

export type StageDomainEntity = {
    stageId: number | null;
    clientId?: string
    name: string;
    description: string;
    image: string | null;
    stageType: StageType | null;
    order: number | null;
    actions: ActionDomainEntity[];
    location: LocationDomainEntity | null;
};

export type GameDomainEntity = {
    gameId: string;
    name: string;
    description: string;
    coverImage?: string | null;
    startText?: string | null;
    endText?: string | null;
    expectedDuration?: string | null;
    mentalDifficulty?: number | null;
    physicalDifficulty?: number | null;
    isPublic?: boolean;
    isPublished?: boolean;
    creatorUsername?: string | null;
    stages?: StageDomainEntity[] | null;
};
