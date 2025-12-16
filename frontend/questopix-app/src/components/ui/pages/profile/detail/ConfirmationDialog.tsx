import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "src/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { PROFILE_STRINGS } from "src/lib/profile-strings";

type ConfirmationDialogProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    actionLabel: string;
    actionTone?: "primary" | "danger";
    onConfirm: () => void;
    isPending?: boolean;
};

const ConfirmationDialog = ({
    isOpen,
    onOpenChange,
    title,
    description,
    actionLabel,
    actionTone = "primary",
    onConfirm,
    isPending,
}: ConfirmationDialogProps) => (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="bg-background-secondary border border-background-tertiary text-text-primary">
            <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription className="text-text-secondary">{description}</DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-3 sm:gap-2">
                <button
                    type="button"
                    onClick={() => onOpenChange(false)}
                    className="inline-flex items-center justify-center rounded-lg border border-background-tertiary px-4 py-2 text-sm font-medium text-text-primary transition hover:border-accent-primary disabled:opacity-60"
                    disabled={isPending}
                >
                    {PROFILE_STRINGS.myGamesDetailPage.dialogs.cancel}
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold text-white transition focus-visible:ring-2 focus-visible:ring-white/60 ${
                        actionTone === "danger"
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-emerald-500 hover:bg-emerald-600"
                    } disabled:opacity-60`}
                    disabled={isPending}
                >
                    {isPending ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {PROFILE_STRINGS.myGamesDetailPage.dialogs.working}
                        </>
                    ) : (
                        actionLabel
                    )}
                </button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);

export default ConfirmationDialog;
