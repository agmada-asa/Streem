import ScreenWidth from "../../interfaces/utility/ScreenWidth";
import ShuffleType from "../../interfaces/utility/ShuffleType";
import { ShuffleButtonProps } from "../../interfaces/props/AudioPlayer";

const ShuffleButton = ({ onClick, primCol, screenWidth, shuffleType }: ShuffleButtonProps) => {
    switch (screenWidth) {
        // LARGE BUTTON
        case ScreenWidth.large:
            return (
                <div role="button" onClick={onClick} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                }}
                    className="flex items-center justify-center h-8 w-8 rounded-full mx-2">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 10L14 12M14 12L12 14M14 12H12.3793C11.7531 12 11.44 12 11.1559 11.9137C10.9043 11.8373 10.6702 11.712 10.4671 11.5451C10.2377 11.3565 10.064 11.096 9.71669 10.575L9.55556 10.3333M12 2L14 4M14 4L12 6M14 4H12.3793C11.7531 4 11.44 4 11.1559 4.0863C10.9043 4.1627 10.6702 4.28796 10.4671 4.45491C10.2377 4.64349 10.064 4.90398 9.71669 5.42496L6.28331 10.575C5.93599 11.096 5.76232 11.3565 5.53288 11.5451C5.32976 11.712 5.09572 11.8373 4.84414 11.9137C4.55996 12 4.24689 12 3.62075 12H2M2 4H3.62075C4.24689 4 4.55996 4 4.84414 4.0863C5.09572 4.1627 5.32976 4.28796 5.53288 4.45491C5.76232 4.64349 5.93599 4.90398 6.28331 5.42496L6.44444 5.66667"
                            stroke={shuffleType == ShuffleType.noShuffle ? "grey" : "white"} stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </div>
            )

        // MEDIUM BUTTON
        case ScreenWidth.medium:
            return (
                <div role="button" onClick={onClick} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                }}
                    className="flex items-center justify-center h-6 w-6 rounded-full mx-1">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 7.5L10.5 9M10.5 9L9 10.5M10.5 9H9.28444C8.81483 9 8.58003 9 8.3669 8.93527C8.17821 8.87797 8.00268 8.78403 7.85034 8.65882C7.67826 8.51739 7.54801 8.32201 7.28752 7.93128L7.16667 7.75M9 1.5L10.5 3M10.5 3L9 4.5M10.5 3H9.28444C8.81483 3 8.58003 3 8.3669 3.06473C8.17821 3.12203 8.00268 3.21597 7.85034 3.34118C7.67826 3.48261 7.54801 3.67799 7.28752 4.06872L4.71248 7.93128C4.45199 8.32202 4.32174 8.51739 4.14966 8.65882C3.99732 8.78403 3.82179 8.87797 3.6331 8.93527C3.41997 9 3.18517 9 2.71556 9H1.5M1.5 3H2.71556C3.18517 3 3.41997 3 3.6331 3.06473C3.82179 3.12203 3.99732 3.21597 4.14966 3.34118C4.32174 3.48261 4.45199 3.67798 4.71248 4.06872L4.83333 4.25"
                            stroke={shuffleType == ShuffleType.noShuffle ? "grey" : "white"} stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </div>
            )

        // SMALL BUTTON
        case ScreenWidth.small:
            return (
                <div role="button" onClick={onClick} style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px `,
                }}
                    className="flex items-center justify-center h-6 w-6 rounded-full mx-1">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 7.5L10.5 9M10.5 9L9 10.5M10.5 9H9.28444C8.81483 9 8.58003 9 8.3669 8.93527C8.17821 8.87797 8.00268 8.78403 7.85034 8.65882C7.67826 8.51739 7.54801 8.32201 7.28752 7.93128L7.16667 7.75M9 1.5L10.5 3M10.5 3L9 4.5M10.5 3H9.28444C8.81483 3 8.58003 3 8.3669 3.06473C8.17821 3.12203 8.00268 3.21597 7.85034 3.34118C7.67826 3.48261 7.54801 3.67799 7.28752 4.06872L4.71248 7.93128C4.45199 8.32202 4.32174 8.51739 4.14966 8.65882C3.99732 8.78403 3.82179 8.87797 3.6331 8.93527C3.41997 9 3.18517 9 2.71556 9H1.5M1.5 3H2.71556C3.18517 3 3.41997 3 3.6331 3.06473C3.82179 3.12203 3.99732 3.21597 4.14966 3.34118C4.32174 3.48261 4.45199 3.67798 4.71248 4.06872L4.83333 4.25"
                            stroke={shuffleType == ShuffleType.noShuffle ? "grey" : "white"} stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </div>
            )
    }
}
export default ShuffleButton