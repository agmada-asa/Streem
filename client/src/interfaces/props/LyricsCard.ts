import { LyricSegment } from "../utility/LyricSegment";

export interface LyricsCardProps {
    primCol: number[],
    isVisible: boolean,
    setIsVisible: (value: React.SetStateAction<boolean>) => void,
    lyricsData: LyricSegment[],
    currAudioTime: number,
    updateCurrAudioTime: (newTime: number) => void,
}