import Artist from "./Artist"

interface Song {
    id: string
    name: string,
    artists: Artist[],
    duration_ms?: number,
    album?: {
        name: string
    },
}

export interface ReduxSong {
    audioId: string
    title: string,
    artists: Artist[],
}

export default Song