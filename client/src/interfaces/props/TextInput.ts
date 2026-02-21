export default interface TextInputProps {
    value: string | number | readonly string[] | undefined,
    id?: string ,
    onChange?: React.ChangeEventHandler<HTMLInputElement> | undefined,
    style?: React.CSSProperties,
}

export interface TextInputWithLabelProps {
    value: string | number | readonly string[] | undefined,
    id?: string ,
    onChange?: React.ChangeEventHandler<HTMLInputElement> | undefined,
    style?: React.CSSProperties,
    label: string,
}