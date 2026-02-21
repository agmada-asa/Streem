import Song from "./Song";

export default interface SearchResult extends Song {
    imgUrl: string,
    distance: number
}