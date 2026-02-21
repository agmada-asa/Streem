import { useState } from 'react'
import './InputRangeSlider.css'
import InputRangeSliderProps from '../../interfaces/props/InputRangeSlider'
import { useAppSelector } from '../../redux/hooks'



function InputRangeSlider({ value, min, max, step, id, width, onInput, onMouseDown, onMouseUp, onTouchStart, onTouchEnd }: InputRangeSliderProps) {
    const [isFocused, setIsFocused] = useState(false)

    const primCol = useAppSelector((state) => state.theme.primaryRGB)

    return (
        <div className='px-2 flex justify-center items-center'>
             <div className='input-container'>
            <input
                    type="range"
            min={min} max={max}
            step={step}
                    value={value}
                    id={id}
                onInput={onInput}
                onMouseDown={(e) => {
                        onMouseDown ? onMouseDown(e) : null
                        setIsFocused(true)
                        }}
                    onMouseUp={(e) => {
                        onMouseUp ? onMouseUp(e) : null
                        setIsFocused(false)
                        }}
                    onTouchStart={(e) => {
                        onTouchStart ? onTouchStart(e) : null
                        setIsFocused(true)
                        }}
                onTouchEnd={(e) => {
                    onTouchEnd ? onTouchEnd(e) : null
                    setIsFocused(false)
                    }}
                className='input'
                style={width}
            ></input>
            <div className="input-bg" style={width} ></div>
            <div className="input-passed" style={{
                width: `calc(${(value / max)} * ${width.width})`,
                backgroundColor: isFocused ? `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]})` : "white",
            }} ></div>
        </div>
       </div>
    )
}

export default InputRangeSlider