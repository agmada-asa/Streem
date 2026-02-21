import TextInputProps from "../../interfaces/props/TextInput";
import './TextInput.css'

const TextInput = ({ value, onChange, style }: TextInputProps) => {
    return (
        <input className="input px-2 py-2 rounded-md" type="text" value={value} onChange={onChange} style={style}></input>
    )
}
export default TextInput