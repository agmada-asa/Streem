import { readFileSync } from "fs"
import { getTracksWithSameGenre } from "../firebase/firestore"
import { getAudioFeaturesForOneTrack, getAudioFeaturesForManyTracks, replaceSpecialCharacters } from "../spotify"
import { similarity } from "./similarity"
import { DocType } from "../interfaces"

// get recommendations for a playlist
export const getPlaylistRecommendations = async (audioIds: string[], ASSETS_PATH: string) => {
    if (audioIds.length != 0) { // only send recommendations when there are songs in the playlist
        // find out how many times we will have to get song recommendations (up to 3)
        const iterations = audioIds.length < 3 ? audioIds.length : 3
        const allPlaylistRecommendations: any[] = []

        // get up to 3 sets of song recommendations for the playlist
        for (let i = 0; i < iterations; i++) {
            // get a random song from the playlist
            const randomIndex = Math.floor(Math.random() * audioIds.length)
            const randomAudioId = audioIds[randomIndex]

            // get the song recommendations
            const songRecommendations = await getSongRecommendations(randomAudioId, ASSETS_PATH)

            // add the song recommendations to the playlist recommendation array
            songRecommendations?.forEach((song) => allPlaylistRecommendations.push(song))
        }

        // a truncated list of all the recommendations we have got
        const truncatedRecommendations: any[] = []

        while (truncatedRecommendations.length < 5) {
            // get a random song from the playlist recommendations
            const randomIndex = Math.floor(Math.random() * allPlaylistRecommendations.length)
            const randomSong = allPlaylistRecommendations[randomIndex]

            // if the song isn't already in the array of recommendations and is not already in the playlist add it to it
            if (!truncatedRecommendations.includes(randomSong) && !audioIds.includes(randomSong.id)) {
                truncatedRecommendations.push(randomSong)
            }
        }

        return truncatedRecommendations
    } else {
        return [] // no results
    }
}

// get recommendations for a song
export const getSongRecommendations = async (audioId: string, ASSETS_PATH: string) => {
    const sameGenreTracks = await getTracksWithSameGenre(audioId) // get tracks in same genre as the song supplied

    const tracksToCompare: any[] = []
    const tracksToCompareIds: any[] = []

    let targetVal = 20 // set a target for the number of tracks to find

    // set it lower if there are not more than 100 in that genre
    if (sameGenreTracks && sameGenreTracks?.length < 100) {
        targetVal = sameGenreTracks.length
    }

    if (sameGenreTracks && sameGenreTracks.length != 0) {
        while (tracksToCompareIds.length < targetVal && sameGenreTracks.length != 0) { // get up to 100 tracks to compare
            // get a random index to find a randomly selcted track
            const randIndex = Math.floor(Math.random() * sameGenreTracks.length)
            const selectedTrack = sameGenreTracks[randIndex]

            // add the track to the array of those to compare if it is not already present and is not the chosen song
            if (!tracksToCompare.includes(selectedTrack) && selectedTrack.id != audioId) {
                tracksToCompare.push(selectedTrack)
                tracksToCompareIds.push(selectedTrack.id)
            }

            // remove track from same genre tracks
            sameGenreTracks.splice(randIndex, 1)
        }

        // get all the songs
        const data = readFileSync('minitracks.json', "utf-8")
        const docData = JSON.parse(data)

        let artist = ""
        let album = ""
        let track = ""

        docData.forEach((doc: DocType) => {
            if (doc["id"] == audioId) {
                // get track data to locate file
                artist = doc["artists"][0]["name"]
                album = doc["album"]["name"]
                track = doc["name"]
            }
        })

        // get audio features for randomly selected track and the tracks chosen to compare
        const trackAudioFeatures = await getAudioFeaturesForOneTrack({ artist: artist, album: album, track: track, ASSETS_PATH: ASSETS_PATH })
        const audioFeatures = await getAudioFeaturesForManyTracks({ tracks: tracksToCompare, ASSETS_PATH: ASSETS_PATH })

        const similarities = []

        for (let i = 0; i < audioFeatures.length; i++) {
            // find the similarity of the chosen track and the current track from those chosen to compare
            const similarityValue = similarity(trackAudioFeatures, audioFeatures[i])

            // add the track with the similarity value to a list of tracks
            similarities.push({ similarity: similarityValue, ...tracksToCompare[i] })
        }

        // sort the array in descending similarity values
        similarities.sort((trackA, trackB) => trackB.similarity - trackA.similarity)

        // truncate the recommendations if the length is more than 5
        if (similarities.length > 5) {
            const truncated = similarities.filter((track, index) => index < 5)
            return truncated // send results
        } else {
            return similarities // send results
        }
    }
}