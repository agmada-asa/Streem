export default interface InputRangeSliderProps {
    value: number,
    min?: string | number,
    max: number,
    step?: string | number,
    id?: string ,
    onInput?: React.FormEventHandler<HTMLInputElement>,
    onMouseDown?: React.MouseEventHandler<HTMLInputElement> ,
    onMouseUp?: React.MouseEventHandler<HTMLInputElement> ,
    onTouchStart?: React.TouchEventHandler<HTMLInputElement> ,
    onTouchEnd?: React.TouchEventHandler<HTMLInputElement> ,
    width: React.CSSProperties,
}