export default interface SelectionChipProps {
    title: string,
    onClick: React.MouseEventHandler<HTMLDivElement> | undefined,
    isSelected: boolean
}