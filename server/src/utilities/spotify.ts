import axios from "axios";
import * as fs from "fs"
import { readFileSync } from "fs";
import path from "path";
import { DocType } from "./interfaces";

export const getSpotifyCredentials = async (): Promise<string> => {
    var client_id = process.env.CLIENT_ID;
    var client_secret = process.env.CLIENT_SECRET;

    const url: string = 'https://accounts.spotify.com/api/token'

    let spotifyToken = ''

    // get spotify api credentials
    await axios.post(
        url,
        {
            grant_type: 'client_credentials',
            client_id: client_id,
            client_secret: client_secret
        },
        {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        }
    ).then((response) => {
        if (response.status == 200) {
            // set access token from data received
            const data = JSON.stringify(response.data);

            fs.writeFile('spotify-token.config.json', data, (err) => {
                if (err) {
                    console.error(`[server] Failure when writing to spotify-token.config.json`);
                } else {
                    console.log(`[server] Spotify access token received`);
                }
            })

            spotifyToken = response.data["access_token"]
        } else {
            // if error 
            console.error(`[server] Error getting spotify access token`);
        }
    })

    return spotifyToken
}

// get track data from spotify
export const getTrack = async ({ audioId, bearer }: { audioId: string, bearer: string }) => {
    const url = `https://api.spotify.com/v1/tracks/${audioId}`

    const response = await axios.get(url, {
        headers: {
            'Authorization': bearer
        }
    })

    return response
}

export const getAudioFeaturesForOneTrack = async ({ artist, album, track, ASSETS_PATH }: { artist: string, album: string, track: string, ASSETS_PATH: string }) => {
    // clean path segments so that file path can be located
    artist = replaceSpecialCharacters(artist)
    album = replaceSpecialCharacters(album)
    track = replaceSpecialCharacters(track)

    const filePath = path.join(ASSETS_PATH, "music", artist, album, track + " audio features.json") // path to json file

    if (fs.existsSync(filePath)) {
        // read audio feeatures from JSON file and return
        const data = readFileSync(filePath, "utf-8")
        const audioFeatures = JSON.parse(data)

        return audioFeatures
    } else {
        const filePath = path.join(ASSETS_PATH, "music", artist, track, track + " audio features.json") // possible path to json file if album name is track name

        if (fs.existsSync(filePath)) {
            // read audio feeatures from JSON file and return
            const data = readFileSync(filePath, "utf-8")
            const audioFeatures = JSON.parse(data)

            return audioFeatures
        } else {
            return null
        }
    }
}

export const getAudioFeaturesForManyTracks = async ({ tracks, ASSETS_PATH }: { tracks: DocType[], ASSETS_PATH: string }) => {
    const audioFeatures: any[] = []

    // for each track get their aduio features and push it to the array
    tracks.forEach(async track => {
        audioFeatures.push(
            await getAudioFeaturesForOneTrack({
                artist: track.artists[0].name,
                album: track.album.name,
                track: track.name,
                ASSETS_PATH: ASSETS_PATH
            }))
    })

    return audioFeatures
}

export const replaceSpecialCharacters = (word: string): string => {
    // removes all non-alphanumeric charachters but keeps spaces and '
    const newWord = word.replace(/[^a-zA-Z0-9['][(][)]\s]/g, '').replace("!", "").replace(".", "").replace(":", "").replace("&", "").replace("?", "").replace(".", "") // P.S. 2 seprate types of full stops included

    return newWord
}