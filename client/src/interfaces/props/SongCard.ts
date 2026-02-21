import Artist from "../utility/Artist";
import { SongCardType } from "../utility/SongCardType";

export default interface SongCardProps {
    audioId: string,
    title: string,
    artists: Artist[],
    index: number,
    shouldShowRemoveButton?: boolean,
    draggable?: boolean,
    addSongToPlaylist?: React.MouseEventHandler<HTMLButtonElement>,
    playSong?: React.MouseEventHandler<HTMLDivElement>,
    type?: SongCardType,
    removeSongFromPlaylist?: React.MouseEventHandler<HTMLDivElement>,
}