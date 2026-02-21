import { DocumentData } from "firebase/firestore"

export interface SongStream {
    numStreams: number,
    id: string
}

export interface PlaylistPlay {
    numPlays: number,
    id: string
}

export interface StreamData {
    mostStreamed: (DocumentData | null | undefined)[],
    mostStreamedPlaylists: (DocumentData | null | undefined)[]
    songs: SongStream[],
    playlists: PlaylistPlay[],
}