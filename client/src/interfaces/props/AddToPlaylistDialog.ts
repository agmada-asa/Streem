import Song from "../utility/Song";

export interface AddToPlaylistDialogProps {
    closeDialog: React.MouseEventHandler<HTMLButtonElement>,
    song?: Song,
}