export interface PlaylistCardProps {
    playlistId: string,
    index: number,
    title: string,
    imageUrl: string,
    widthStyle?: string
}

export interface AddToPlaylistCardProps extends PlaylistCardProps {
    addToPlaylist: React.MouseEventHandler<HTMLDivElement>
}