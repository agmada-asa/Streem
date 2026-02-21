export interface Artist{
    name: string
}

export interface DocType{
    artists: Artist[],
    id: string,
    album: { name: string },
    name: string,
}