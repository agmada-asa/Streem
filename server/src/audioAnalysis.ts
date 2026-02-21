import { createWriteStream, readFileSync, writeFile } from "fs"
import { getAudioFeaturesForOneTrack, getSpotifyCredentials } from "./utilities/spotify"

const main = () => {
    const data = readFileSync('minitracks.json', "utf-8")

    const docData = JSON.parse(data) // get all the songs

    const newData: any[] = []

    let i = 0

    const timer = setInterval(async (): Promise<any> => {
        let SPOTIFY_TOKEN = "BQCOfzu2hlC-qZujVePRMhUFOBxgPN6QS3m2lBmQW__1FIZJz-i1uA7OJlsvlSQdwh2XejmYkHXCio5Gq4f8MTOTUcsdtEAEPvTvUSyuPGv1s4UknSc"

        if (i < docData.length) {
            const track = docData[i]
            const id = track.id

            try {
                const audioFeautures = await getAudioFeaturesForOneTrack({ audioId: id, bearer: "Bearer " + SPOTIFY_TOKEN })

                track.audio_features = audioFeautures[0]

                newData.push(track)

                console.log("[server] Got audio features for: " + id)
            } catch (e) {
                console.error(`[server] Error getting audio features for: ` + id)
            }

            i++
        } else {
            clearInterval(timer)

            console.log(newData.length)

            writeFile('minitracks2.json', JSON.stringify(newData), (err) => {
                if (err) {
                    console.error(`[server]: Failure when writing to minitracks.json`);
                }
            })
        }
    }, 1500)
}

main()