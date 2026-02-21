export interface ConfirmationDialogProps {
    title: string,
    completeAction: React.MouseEventHandler<HTMLButtonElement>,
    cancelAction: React.MouseEventHandler<HTMLButtonElement>,
    completeActionBtnText: string,
    cancelActionBtnText: string,
    completeActionBtnColour: string,
    cancelActionBtnColour: string
}