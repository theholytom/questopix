import { Input } from "src/components/ui/input";

type InfoFieldProps = {
    label: string;
    value: string;
    isLoading?: boolean;
};

const InfoField = ({ label, value, isLoading }: InfoFieldProps) => (
    <div className="space-y-2">
        <p className="text-sm text-text-secondary">{label}</p>
        <Input
            readOnly
            value={value}
            className={`h-12 rounded-xl border-background-tertiary bg-background-secondary text-text-primary placeholder:text-text-secondary ${
                isLoading ? "animate-pulse" : ""
            }`}
        />
    </div>
);

export default InfoField;
