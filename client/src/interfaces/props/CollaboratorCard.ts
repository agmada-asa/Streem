export interface CollaboratorCardProps {
    photoURL: string,
    displayName: string,
    shouldShowAddBtn: boolean,
    onAddBtnClick?: React.MouseEventHandler<HTMLButtonElement>,
    onRemoveBtnClick?: React.MouseEventHandler<HTMLButtonElement>
}