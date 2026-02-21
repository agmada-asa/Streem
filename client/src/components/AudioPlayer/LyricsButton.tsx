import { BaseButton } from "../../interfaces/props/AudioPlayer"
import ScreenWidth from "../../interfaces/utility/ScreenWidth";
import { MicrophoneIcon } from "@heroicons/react/24/outline";

const LyricsButton = ({ onClick, primCol, screenWidth }: BaseButton) => {
    switch (screenWidth) {
        case ScreenWidth.large:
            return (
                <div role="button" onClick={onClick} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                }}
                    className="flex items-center justify-center h-8 w-8 rounded-full mx-2"
                >
                    <MicrophoneIcon className=" h-4 w-4 " />
                </div>
            )
        case ScreenWidth.medium:
            return (
                <div role="button" onClick={onClick} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                }}
                    className="flex items-center justify-center h-6 w-6 rounded-full mx-1"
                >
                    <MicrophoneIcon className=" h-3 w-3 " />
                </div>
            )
        case ScreenWidth.small:
            return (
                <div role="button" onClick={onClick} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                }}
                    className="flex items-center justify-center h-6 w-6 rounded-full mx-1"
                >
                    <MicrophoneIcon className=" h-3 w-3 " />
                </div>
            )
        default:
            break;
    }
}

export default LyricsButton