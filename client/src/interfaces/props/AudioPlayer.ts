import LoopTypes from "../utility/LoopTypes";
import ScreenWidth from "../utility/ScreenWidth";
import ShuffleType from "../utility/ShuffleType";

export interface BaseButton {
    onClick?: React.MouseEventHandler<HTMLDivElement>,
    primCol: number[],
    screenWidth: ScreenWidth,
}

export interface TrackButtonProps extends BaseButton {
    disabled: boolean
}

export interface PlayPauseButtonProps extends TrackButtonProps {
    isPlaying: boolean,
}

export interface LoopButtonProps extends BaseButton {
    loopType: LoopTypes,
}

export interface ShuffleButtonProps extends BaseButton {
    shuffleType: ShuffleType,
}

export interface QueueSheetProps {
    isVisible: boolean,
    setIsVisible: (value: React.SetStateAction<boolean>) => void,
}