import { BackwardIcon, ForwardIcon } from "@heroicons/react/24/solid"
import { TrackButtonProps } from "../../interfaces/props/AudioPlayer"
import ScreenWidth from "../../interfaces/utility/ScreenWidth"

const PreviousTrackButton = ({ onClick, primCol, screenWidth, disabled }: TrackButtonProps) => {
    switch (screenWidth) {
        case ScreenWidth.large: // large button
            return (
                <div role="button" onClick={!disabled ? onClick : undefined} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                    cursor: disabled ? "default" : undefined
                }}
                    className="flex items-center justify-center h-8 w-8 rounded-full mx-2"
                >
                    <BackwardIcon className={`h-4 w-4 ${disabled ? "text-gray-600" : ""}`} />
                </div>
            )
        case ScreenWidth.medium: // medium button
            return (
                <div role="button" onClick={!disabled ? onClick : undefined} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                    cursor: disabled ? "default" : undefined
                }}
                    className="flex items-center justify-center h-6 w-6 rounded-full mx-1"
                >
                    <BackwardIcon className={`h-3 w-3 ${disabled ? "text-gray-600" : ""}`} />
                </div>
            )
        case ScreenWidth.small: // small button
            return (
                <div role="button" onClick={!disabled ? onClick : undefined} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                    cursor: disabled ? "default" : undefined
                }}
                    className="flex items-center justify-center h-6 w-6 rounded-full mx-1"
                >
                    <BackwardIcon className={`h-3 w-3 ${disabled ? "text-gray-600" : ""}`} />
                </div>
            )
        default:
            break;
    }
}

const NextTrackButton = ({ onClick, primCol, screenWidth, disabled }: TrackButtonProps) => {
    switch (screenWidth) {
        case ScreenWidth.large: // large button
            return (
                <div role="button" onClick={!disabled ? onClick : undefined} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                    cursor: disabled ? "default" : undefined
                }}
                    className="flex items-center justify-center h-8 w-8 rounded-full mx-2"
                >
                    <ForwardIcon className={`h-4 w-4 ${disabled ? "text-gray-600" : ""}`} />
                </div>
            )
        case ScreenWidth.medium: // medium button
            return (
                <div role="button" onClick={!disabled ? onClick : undefined} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                    cursor: disabled ? "default" : undefined
                }}
                    className="flex items-center justify-center h-6 w-6 rounded-full mx-1"
                >
                    <ForwardIcon className={`h-3 w-3 ${disabled ? "text-gray-600" : ""}`} />
                </div>
            )
        case ScreenWidth.small: // small button
            return (
                <div role="button" onClick={!disabled ? onClick : undefined} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                    cursor: disabled ? "default" : undefined
                }}
                    className="flex items-center justify-center h-6 w-6 rounded-full mx-1"
                >
                    <ForwardIcon className={`h-3 w-3 ${disabled ? "text-gray-600" : ""}`} />
                </div>
            )
        default:
            break;
    }
}

export { PreviousTrackButton, NextTrackButton }