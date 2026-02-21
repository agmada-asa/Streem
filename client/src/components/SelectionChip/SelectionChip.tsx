import SelectionChipProps from "../../interfaces/props/SelectionChip"

const SelectionChip = ({ title, onClick, isSelected }: SelectionChipProps) => {
    return (
        <div
            className=" bg-slate-800 w-fit px-4 py-1 mx-1 rounded-full"
            style={{
                userSelect: "none",
                outline: isSelected ? " white solid 2px" : "none"
            }}
            role="button"
            onClick={onClick}>
            {title}
        </div>
    )
}
export default SelectionChip