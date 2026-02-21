import { statSync, createReadStream, existsSync } from "fs";
import { Request, Response } from "express"
import path from "path";
import { replaceSpecialCharacters } from "./spotify";
import { DocumentData } from "firebase/firestore";

const CHUNK_SIZE = 500 * 1e3;  //  0.5MB chunk size

export const streamAudio = (req: Request, res: Response, data: DocumentData, ASSETS_PATH: string) => {
    try {
        // get track data to locate file and send as response
        const artist = replaceSpecialCharacters(data["artists"][0]["name"])
        const album = replaceSpecialCharacters(data["album"]["name"])
        const track = replaceSpecialCharacters(data["name"])

        const filePath = path.join(ASSETS_PATH, "music", artist, album, track + ".mp3") // path to audio file

        if (existsSync(filePath)) {
            sendAudioDownPipe(req, res, filePath) // stream audio to client
        } else {
            const filePath = path.join(ASSETS_PATH, "music", artist, track, track + ".mp3") // possible path to audio file if album name is track name

            if (existsSync(filePath)) {
                sendAudioDownPipe(req, res, filePath) // stream audio to client
            } else {
                // send error message
                res.send({
                    status: 404,
                    statusText: "Error fetching music",
                    message: "Error fetching music"
                })
            }
        }
    } catch (e) {
        // send error message
        res.send({
            status: 404,
            statusText: "Error fetching music",
            message: "Error fetching music"
        })
    }
}

const sendAudioDownPipe = (req: Request, res: Response, filePath: string) => {
    // send audio in chunks
    const range = req.headers.range || "0";
    const audioSize = statSync(filePath).size; // get audio size
    const start = Number(range.replace(/\D/g, ""));
    const end = Math.min(start + CHUNK_SIZE, audioSize - 1);
    const contentLength = end - start + 1;

    // set headers for transfer to client
    const headers = {
        "Content-Range": `bytes ${start}-${end}/${audioSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": contentLength,
        "Content-Type": "audio/mpeg",
        "Transfer-Encoding": "chunked"
    };
    res.writeHead(206, headers);

    // create audio stream
    const stream = createReadStream(filePath, { start, end });
    stream.pipe(res);
}