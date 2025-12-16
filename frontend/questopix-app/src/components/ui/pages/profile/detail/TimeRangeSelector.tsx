import { PROFILE_STRINGS } from "src/lib/profile-strings";

type TimeRangeSelectorProps = {
    value: string;
    onChange: (next: string) => void;
};

const ranges = [
    { label: PROFILE_STRINGS.myGamesDetailPage.timeRanges.last7, value: "7d" },
    { label: PROFILE_STRINGS.myGamesDetailPage.timeRanges.last30, value: "30d" },
    { label: PROFILE_STRINGS.myGamesDetailPage.timeRanges.last90, value: "90d" },
    { label: PROFILE_STRINGS.myGamesDetailPage.timeRanges.all, value: "all" },
];

const TimeRangeSelector = ({ value, onChange }: TimeRangeSelectorProps) => (
    <div className="flex flex-wrap items-center gap-2">
        {ranges.map((range) => {
            const isActive = value === range.value;
            return (
                <button
                    key={range.value}
                    type="button"
                    onClick={() => onChange(range.value)}
                    className={`rounded-full px-4 py-2 text-sm transition ${
                        isActive
                            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-900/30"
                            : "bg-background-secondary text-text-secondary hover:text-text-primary"
                    }`}
                >
                    {range.label}
                </button>
            );
        })}
    </div>
);

export default TimeRangeSelector;
