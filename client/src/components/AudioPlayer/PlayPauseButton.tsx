import { PlayIcon } from "@heroicons/react/24/solid"
import { PauseIcon } from "@heroicons/react/24/solid"
import { PlayPauseButtonProps } from "../../interfaces/props/AudioPlayer"
import ScreenWidth from "../../interfaces/utility/ScreenWidth"

const PlayPauseButton = ({ onClick, primCol, isPlaying, screenWidth, disabled }: PlayPauseButtonProps) => {
    switch (screenWidth) {
        case ScreenWidth.large: // large button
            return (
                <div role="button" onClick={!disabled ? onClick : undefined} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                    cursor: disabled ? "default" : undefined
                }}
                    className={`flex items-center justify-center h-8 w-8 rounded-full ml-2 mr-2 ${disabled ? "text-gray-600" : ""}`}>
                    {isPlaying ?
                        <PauseIcon className=" h-4 w-4 " /> : <PlayIcon className=" h-4 w-4" />}
                </div>
            )
        case ScreenWidth.medium: // medium button
            return (
                <div role="button" onClick={!disabled ? onClick : undefined} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                    cursor: disabled ? "default" : undefined
                }}
                    className={`flex items-center justify-center h-6 w-6 rounded-full ml-1 mr-1 ${disabled ? "text-gray-600" : ""}`}
                >
                    {isPlaying ?
                        <PauseIcon className=" h-3 w-3 " /> : <PlayIcon className=" h-3 w-3" />}
                </div>
            )
        case ScreenWidth.small: // small button
            return (
                <div role="button" onClick={!disabled ? onClick : undefined} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                    cursor: disabled ? "default" : undefined
                }}
                    className={`flex items-center justify-center h-6 w-6 rounded-full ml-1 mr-1 ${disabled ? "text-gray-600" : ""}`}
                >
                    {isPlaying ?
                        <PauseIcon className=" h-3 w-3 " /> : <PlayIcon className=" h-3 w-3" />}
                </div>
            )
        default:
            break;
    }
}

export default PlayPauseButton