import express, { Express, NextFunction, Request, Response } from "express"
import dotenv from "dotenv"
import { getSpotifyCredentials } from "./utilities/spotify"
import { getPlaylist, getTrack, createPlaylist, updatePlaylist, getUsersPlaylists, addSongToPlaylist, deletePlaylist, savePlaylistToLibrary, removePlaylistFromLibrary, removeSongFromPlaylist, getTracksWithSameGenre, addUserStream, getUserStreamData, addPlaylistPlay, likeSong, unlikeSong, getIsSongLiked, getLikedSongs, searchUsers } from "./utilities/firebase/firestore"
import { searchTrackGeneral, searchTrackTyped } from "./utilities/search/search"
import path from "path"
import { streamAudio } from "./utilities/stream"
import bodyParser from "body-parser"
import { getPlaylistRecommendations, getSongRecommendations } from "./utilities/recommendation/recommendation"
import { getLyrics } from "./utilities/lyrics"

const cors = require("cors")

dotenv.config()

const app: Express = express();
const parser = bodyParser.json() // required for parsing data passed by POST and PUT requests
const PORT: string | number = process.env.PORT || 3000;
let SPOTIFY_TOKEN = '';
const ASSETS_PATH: string = path.join(__dirname, "assets")

// Middleware to check the referer header
const checkReferer = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization
    const referer = req.headers.referer

    if (authHeader === "dev-authorization" || referer?.startsWith('http://127.0.0.1:5173/')) {
        next(); // Allow the request to proceed
    } else {
        res.status(403).send('Forbidden'); // Return a 403 Forbidden status
    }
};

app.use(cors());
app.use(parser)

// API endpoint to stream music from
app.get("/music/:audioId", async (req: Request, res: Response) => {
    const audioId = req.params.audioId // get id of requested song

    // don't send audio if nothing is queued
    if (audioId == "nothing_queued") {
        res.send(null)
        return
    }

    // log request
    console.log("[server] Audio requested with audioId: " + audioId)

    const data = await getTrack(audioId) // get track details

    if (data) { // send back audio if track eists
        streamAudio(req, res, data, ASSETS_PATH) // stream audio to client
    } else {
        res.send(null)
    }
})

// API endpoint to get lyrics from
app.get("/lyrics/:audioId", async (req: Request, res: Response) => {
    const audioId = req.params.audioId // get id of requested song

    // don't send lyrics if nothing is queued
    if (audioId == "nothing_queued") {
        res.send(null)
        return
    }

    // log request
    console.log("[server] Lyrics requested for song with audioId: " + audioId)

    const data = await getTrack(audioId) // get track details

    if (data) { // send back lyrics if track eists
        getLyrics(req, res, data, ASSETS_PATH) // send lyrics to client
    } else {
        res.send(null)
    }
})

// API endpoint to get cover image
app.get("/image/:audioId/:size?", async (req: Request, res: Response) => {
    const audioId = req.params.audioId // get id of requested song
    const size = req.params.size

    // send default icon is nothing is queued
    if (audioId == "nothing_queued") {
        res.sendFile(path.join(ASSETS_PATH, "images", "Icon.png"))
        return
    }

    const data = await getTrack(audioId) // get track details

    if (data) { // send album cover if track exists
        let imageIndex = 0

        // choose the size of image to return based on the request
        if (data["album"]["images"].length >= 3 && size != null) {
            switch (size) {
                case "large":
                    imageIndex = 0
                    break;
                case "medium":
                    imageIndex = 1
                    break;
                case "small":
                    imageIndex = 2
                    break;
                default:
                    break;
            }
        }

        const imgUrl = data["album"]["images"][imageIndex]["url"]

        console.log(`[server] Image requested with url: ${imgUrl}`)

        // redirect to image url
        res.redirect(imgUrl)
    } else {
        res.sendFile(path.join(ASSETS_PATH, "images", "Icon.png"))
    }
})

// API endpoint to get a track's details
app.get("/track/:audioId", async (req: Request, res: Response) => {
    const audioId = req.params.audioId // get id of requested song

    const data = await getTrack(audioId) // get track details

    res.send(data)
})

// API endpoint to search music from
app.get("/search/:query/:type?", async (req: Request, res: Response) => {
    const query = req.params.query.toLowerCase() // get query
    const type = req.params.type?.toLowerCase() // get type if any

    console.log(`[server] Search query made for: ${query} ${type ? `with type "${type}"` : ""}`)

    if (type) {
        // search for tracks and return first 50 results
        const result = (await searchTrackTyped(query, type)).slice(0, 50)
        res.send(result)
    } else {
        // search for track
        const searchedTracks = await searchTrackGeneral(query)

        // only necessary to return first 50 results
        const top50 = searchedTracks.slice(0, 50)

        res.send(top50)
    }
})

// API endpoint to create new playlist
app.post("/new/playlist", async (req: Request, res: Response) => {
    const data = req.body

    const docId = await createPlaylist(data, data.creatorId)

    console.log(`[server] New playlist created with id: ${docId}`)

    res.send({ docId })
})

// API endpoint to update a playlist
app.put("/update/playlist", async (req: Request, res: Response) => {
    const newData = req.body

    const docId = await updatePlaylist(newData.newData, newData.playlistId)

    console.log(`[server] Updated playlist with id: ${docId}`)

    res.send({ docId: docId })
})

// API endpoint to add songs to a playlist
app.put("/update/playlist/addSong", async (req: Request, res: Response) => {
    const newData = req.body

    const data = await addSongToPlaylist(newData.playlistId, newData.songId)

    console.log(`[server] Add song to playlist with id: ${newData.playlistId}`)

    // return complete song data from id provided
    res.send(data)
})

// API endpoint to remove songs from a playlist
app.put("/update/playlist/removeSong", async (req: Request, res: Response) => {
    const newData = req.body

    const data = await removeSongFromPlaylist(newData.playlistId, newData.songId)

    console.log(`[server] Removed song from playlist with id: ${newData.playlistId}`)

    // return complete song data from id provided
    res.send(data)
})

// API endpoint to get a playlist
app.get("/playlist/:playlistId", async (req: Request, res: Response) => {
    const playlistId = req.params.playlistId

    console.log(`[server] Playlist requested with playlistId: ${playlistId}`)

    // get playlist data
    const data = await getPlaylist(playlistId)

    res.send(data)
})

// API endpoint to delete a playlist
app.delete("/delete/playlist", async (req: Request, res: Response) => {
    const playlistId = req.body.playlistId
    const userId = req.body.userId

    await deletePlaylist(playlistId, userId) // delete playlist

    console.log(`[server] Playlist deleted with playlistId: ${playlistId}`)

    res.sendStatus(200) // send 200 status to show successful deletion
})

// API endpoint to save a playlist to a user's library
app.put("/save/playlist", async (req: Request, res: Response) => {
    const data = req.body

    // get ids from posted data
    const playlistId = data.playlistId
    const userId = data.userId

    // save playlist to library
    await savePlaylistToLibrary(playlistId, userId)

    console.log(`[server] Playlist with id ${playlistId} saved for user with id ${userId}`)

    res.sendStatus(200)
})

// API endpoint to remove a playlist from a user's library
app.put("/remove/playlist", async (req: Request, res: Response) => {
    const data = req.body

    // get ids from posted data
    const playlistId = data.playlistId
    const userId = data.userId

    // remove playlist from library
    await removePlaylistFromLibrary(playlistId, userId)

    console.log(`[server] Playlist with id ${playlistId} removed for user with id ${userId}`)

    res.sendStatus(200)
})

// API endpoint to get a user's playlists
app.get("/user/playlists/:userId", async (req: Request, res: Response) => {
    const userId = req.params.userId

    console.log(`[server] Playlists requested for user with id: ${userId}`)

    // get user's playlists
    const data = await getUsersPlaylists(userId)

    // return user's playlists
    res.send(data)
})

// API endpoint to get a user's streaming data
app.get("/user/streamData/:userId", async (req: Request, res: Response) => {
    const userId = req.params.userId

    console.log(`[server] Streaming data requested for user with id: ${userId}`)

    // get the user streaming data
    const streamData = await getUserStreamData(userId)

    // return the streaming data
    res.send(streamData)
})

app.post("/user/isSongLiked", async (req: Request, res: Response) => {
    const data = req.body

    // get the audioId and the userId
    const audioId = data.audioId
    const userId = data.userId

    // get if the song is liked
    const response = await getIsSongLiked(audioId, userId)

    console.log(`[server] Get song like status for song with id ${audioId}`)

    res.send({ isLiked: response })
})

// API endpoint to get a user's liked songs
app.get("/user/likedSongs/:userId", async (req: Request, res: Response) => {
    const userId = req.params.userId

    console.log(`[server] Getting liked songs for user with id: ${userId}`)

    const response = await getLikedSongs(userId)

    res.send(response)
})

// API endpoint to get song recommendations for a playlist
app.post("/recommendations/playlist", async (req: Request, res: Response) => {
    const data = req.body
    const audioIds = data.audioIds // get audioIds of songs in playlist

    const start = Date.now()

    console.log("[server] Getting recommendations for playlist")

    // get playlist recommendations
    const response = await getPlaylistRecommendations(audioIds, ASSETS_PATH)

    const end = Date.now()

    console.log(`TIME TO GET PLAYLIST RECOMMENDATIONS: ${(end - start) / 1000}s`)

    // return results
    res.send(response)
})

// API enpoint to get song recommendations for a queue
app.post("/recommendations/song", async (req: Request, res: Response) => {
    const data = req.body
    const audioId = data.audioId // get audioId of song

    console.log(`[server] Getting recommendations for song with audioId: ${audioId}`)

    // get song recommendations
    const response = await getSongRecommendations(audioId, ASSETS_PATH)

    // return results
    res.send(response)
})

// API endpoint to add a stream for a song
app.post("/interactions/stream", async (req: Request, res: Response) => {
    const data = req.body

    // get the supplied audioId and userId
    const audioId = data.audioId
    const userId = data.userId

    // add the stream
    const response = await addUserStream(audioId, userId)

    console.log(`[server] Added new stream for song with id ${audioId}`)

    // send the new stream count for the song back
    res.send({ newStreams: response })
})

// API endpoint to add a play for a playlist
app.post("/interactions/playlistPlay", async (req: Request, res: Response) => {
    const data = req.body

    // get the supplied playlistId and userId
    const playlistId = data.playlistId
    const userId = data.userId

    // add the play
    const response = await addPlaylistPlay(playlistId, userId)

    console.log(`[server] Added new play for playlist with id ${playlistId}`)

    // send the new play count for the playlist back
    res.send({ newPlays: response })
})

// API endpoint to like a song
app.post("/interactions/song/like", async (req: Request, res: Response) => {
    const data = req.body

    // get the audioId and the userId
    const audioId = data.audioId
    const userId = data.userId

    // add the like
    const response = await likeSong(audioId, userId)

    console.log(`[server] Liked song with id ${audioId}`)

    res.send({ isLiked: response })
})

// API endpoint to unlike a song
app.post("/interactions/song/unlike", async (req: Request, res: Response) => {
    const data = req.body

    // get the audioId and the userId
    const audioId = data.audioId
    const userId = data.userId

    // remove the like
    const response = await unlikeSong(audioId, userId)

    console.log(`[server] Unliked song with id ${audioId}`)

    res.send({ isLiked: response })
})

// API endpoint to search for users
app.post("/searchUsers", async (req: Request, res: Response) => {
    const data = req.body

    // get the user name of the user being searched for and put in lowercase
    const displayName = data.displayName.toLowerCase()

    // get the results
    const users = await searchUsers(displayName)

    console.log(`[server] Searching for user with displayName "${displayName}"`)

    res.send(users)
})

// API endpoint to aff a playlist to a collaborators library
app.post("/addPlaylistToCollaboratorLibrary", async (req: Request, res: Response) => {
    const data = req.body

    // get the id of the playlist and the collaborator
    const playlistId = data.playlistId
    const colloboratorId = data.colloboratorId

    // save it to their library
    await savePlaylistToLibrary(playlistId, colloboratorId)
})

app.get("/", async (req: Request, res: Response) => {
    res.send("Welcome to my music streaming platform!");
});

// initialise app and get spotify token
app.listen(PORT, async () => {
    SPOTIFY_TOKEN = await getSpotifyCredentials()

    console.log(`[server] Server is running at http://localhost:${PORT}`);
});