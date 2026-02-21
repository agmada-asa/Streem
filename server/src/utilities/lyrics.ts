import path from "path"
import { existsSync, readFileSync } from "fs"
import { Request, Response } from "express"
import { replaceSpecialCharacters } from "./spotify"
import { DocumentData } from "firebase/firestore"

const timeToSeconds = (timeString: string) => {
    // split the time into hours, minutes, and seconds,milliseconds
    const parts = timeString.split(/[:,]/) // split by ':' and ','
    
    const hours = parseInt(parts[0], 10)
    const minutes = parseInt(parts[1], 10)
    const seconds = parseInt(parts[2], 10)
    const milliseconds = parseInt(parts[3], 10)

    // convert all parts to seconds
    const totalSeconds = (hours * 3600) + (minutes * 60) + seconds + (milliseconds / 1000)

    return totalSeconds
}

const processSRTFile = (lyricsPath: string) => {
    const srtFile = readFileSync(lyricsPath, "utf8")

    const parts = srtFile.split("\n\n")
    let sections: string[][] = []
    let formattedLyrics: any[] = []

    parts.forEach(part => {
        if (part != "") {
            const [index, timerange, content] = part.split("\n")
            sections.push([index, timerange, content])
        }
    })

    sections.forEach(section => {
        const timerange = section[1]
        const times = timerange.split(" --> ")

        const newTimes = [timeToSeconds(times[0]), timeToSeconds(times[1])]

        const data = {
            index: section[0],
            startTime: newTimes[0],
            endTime: newTimes[1],
            content: section[2]
        }

        formattedLyrics.push(data)
    })

    return formattedLyrics
}

export const getLyrics = (req: Request, res: Response, data: DocumentData, ASSETS_PATH: string) => {
    // get track data to locate file and send as response
    const artist = replaceSpecialCharacters(data["artists"][0]["name"])
    const album = replaceSpecialCharacters(data["album"]["name"])
    const track = replaceSpecialCharacters(data["name"])

    const filePath = path.join(ASSETS_PATH, "music", artist, album, track + " lyrics.srt") // path to lyrics file

    if (existsSync(filePath)) {
        // TODO: get lyrics
        const lyrics = processSRTFile(filePath)
        res.send(lyrics)
    } else {
        const filePath = path.join(ASSETS_PATH, "music", artist, track, track + " lyrics.srt") // possible path to lyrics file if album name is track name

        if (existsSync(filePath)) {
            // TODO get lyrics
            const lyrics = processSRTFile(filePath)
            res.send(lyrics)
        } else {
            // send error message
            res.send({
                status: 404,
                statusText: "Error fetching lyrics",
                message: "Error fetching lyrics"
            })
        }
    }
}