import Song from "../utility/Song";

export default interface PlaylistSearchDialogProps {
    closeDialog?: React.MouseEventHandler<HTMLDivElement>,
    addSongToPlaylist: (song: Song) => Promise<void>,
}