import type { ReactNode } from "react";

type StatCardProps = {
    label: string;
    value: string;
    icon?: ReactNode;
    hint?: string;
    tone?: "default" | "accent" | "muted";
};

const StatCard = ({ label, value, icon, hint, tone = "default" }: StatCardProps) => {
    const toneClass =
        tone === "accent"
            ? "border-emerald-500/50 bg-emerald-500/10"
            : tone === "muted"
              ? "border-background-tertiary bg-background-secondary/60"
              : "border-background-tertiary bg-background-secondary";

    return (
        <div className={`rounded-2xl border px-4 py-5 ${toneClass}`}>
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-text-secondary">{label}</p>
                {icon ? <span className="text-text-secondary">{icon}</span> : null}
            </div>
            <p className="mt-3 text-2xl font-semibold text-text-primary">{value}</p>
            {hint ? <p className="mt-1 text-xs text-text-secondary">{hint}</p> : null}
        </div>
    );
};

export default StatCard;
