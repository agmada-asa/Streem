import Song from "./Song"

export default interface PlaylistType {
    description: string
    public: boolean
    creatorId: string
    title: string,
    type: string,
    imageUrl: string,
    songs: Song[],
    playlistId: string,
    collaborators?: CollaboratorDetails[],
    collaboratorIds?: string[]
}

export interface CreatorDetails {
    displayName: string,
    photoURL: string,
}

export interface CollaboratorDetails extends CreatorDetails {
    id: string
}