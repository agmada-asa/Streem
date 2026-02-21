import TextInput from "./TextInput";
import { TextInputWithLabelProps } from "../../interfaces/props/TextInput";

const TextInputWithLabel = ({ value, onChange, label }: TextInputWithLabelProps) => {
    return (
        <div className="flex flex-col justify-start items-start py-2">
            <p className="py-2 text-lg font-bold">{label}</p>
            <TextInput
                value={value}
                onChange={onChange}
                style={{ width: "80%" }}
            />
        </div>
    )
}
export default TextInputWithLabel