import { DocumentData, addDoc, arrayRemove, arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, getFirestore, query, setDoc, updateDoc, where } from "firebase/firestore"
import { app } from "./firebase"
import { deletePlaylistImage } from "./storage"
import { PlaylistPlay, SongStream, StreamData } from "../../interfaces/StreamData"

const db = getFirestore(app)

export const getTrack = async (audioId: string) => {
    // referene to specific track data
    const docRef = doc(db, "songs", audioId)
    // get document
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return docSnap.data()
    } else {
        // docSnap.data() will be undefined in this case
        return null
    }
}

export const createPlaylist = async (data: any, userId: string) => {
    // Add a new document with a generated id.
    const docRef = await addDoc(collection(db, "playlists"), {
        ...data,
        type: "user"
    });

    // Add the playlist to a list of the user's playlists
    const userRef = doc(db, "users", userId);
    await setDoc(userRef, {
        playlists: arrayUnion(docRef.id)
    }, { merge: true })

    return docRef.id
}

export const savePlaylistToLibrary = async (playlistId: string, userId: string) => {
    // Add the playlist to a list of the user's playlists
    const userRef = doc(db, "users", userId);

    await setDoc(userRef, {
        playlists: arrayUnion(playlistId)
    }, { merge: true })
}

export const removePlaylistFromLibrary = async (playlistId: string, userId: string) => {
    // Remove the playlist from a list of the user's playlists
    const userRef = doc(db, "users", userId);

    await setDoc(userRef, {
        playlists: arrayRemove(playlistId)
    }, { merge: true })
}

export const updatePlaylist = async (data: any, playlistId: string) => {
    // Update the existing playist using its document ref
    const docRef = doc(db, "playlists", playlistId)

    await updateDoc(docRef, {
        ...data
    })

    return docRef.id
}

export const addSongToPlaylist = async (playlistId: string, songId: string) => {
    // Update the existing playist using its document ref
    const docRef = doc(db, "playlists", playlistId)

    const data = await getTrack(songId)

    updateDoc(docRef, {
        songs: arrayUnion(data)
    })

    return data
}

export const removeSongFromPlaylist = async (playlistId: string, songId: string) => {
    // Update the existing playist using its document ref
    const docRef = doc(db, "playlists", playlistId)

    const data = await getTrack(songId)

    updateDoc(docRef, {
        songs: arrayRemove(data)
    })

    return data
}

export const getPlaylist = async (playlistId: string) => {
    // referene to specific playlist data
    const docRef = doc(db, "playlists", playlistId)
    // get document
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const doc = docSnap.data() // get the playlist

        return doc
    } else {
        // docSnap.data() will be undefined in this case
        return null
    }
}

export const deletePlaylist = async (playlistId: string, userId: string) => {
    const usersRef = collection(db, "users")

    // referene to specific playlist data
    const docRef = doc(db, "playlists", playlistId)

    // playlist id to delete from the list of a user's playlist
    const playlistIdToDelete = docRef.id

    // delete playlist
    await deleteDoc(docRef)

    // delete playlist cover image from cloud storage
    await deletePlaylistImage(playlistId, userId)

    // find each user that has currently saved the playlist and remove it from their library
    const q = query(usersRef, where("playlists", "array-contains", playlistId))
    const querySnap = await getDocs(q)

    querySnap.forEach(async (user) => {
        const userId = user.id

        // remove playlist id from a list of the user's playlists
        const userRef = doc(db, "users", userId);
        await setDoc(userRef, {
            playlists: arrayRemove(playlistIdToDelete)
        }, { merge: true })
    })
}

export const getUsersPlaylists = async (userId: string) => {
    // find the user on the db
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    let userPlaylists: DocumentData[] = []

    // if the user exists
    if (userSnap.exists()) {
        const data = userSnap.data()
        const playlists = data.playlists

        if (playlists) {
            // get the playlist data from the ids stored in the user's document
            const promises = playlists.map(async (playlist: string) => {
                const data = await getPlaylist(playlist)

                if (data != null) {
                    return { ...data, playlistId: playlist }
                }
            });

            // wait for all promises to resolve
            const results = await Promise.all(promises);

            // flatten the array of arrays into a single array
            const allResults = results.flat();

            userPlaylists = allResults
        }
    }

    // return all of users playlists
    return userPlaylists
}

export const getTracksWithSameGenre = async (audioId: string) => {
    const track = await getTrack(audioId) // get the specified track

    if (track) { // find similar tracks if the target track exists
        // reference to songs collection
        const songsRef = collection(db, "songs")

        const searchGenres = track.genres

        const promises = searchGenres.map(async (element: unknown) => {
            const q = query(songsRef, where("genres", "array-contains", element))

            const querySnap = await getDocs(q)

            return querySnap.docs.map(doc => doc.data())
        });

        // wait for all promises to resolve
        const results = await Promise.all(promises);

        // flatten the array of arrays into a single array
        const allResults = results.flat();

        return allResults;
    } else {
        return null
    }
}

export const addUserStream = async (audioId: string, userId: string) => {
    // find the user on the db
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
        const userData = userSnap.data()
        let streamData: StreamData = userData.streamData // get the users stream data

        if (streamData) { // if the user already has stream data
            if (streamData.songs) {
                // find the required song to update its streams
                let desiredSong = streamData.songs.filter((s) => s.id == audioId)[0]

                if (desiredSong) { // if it exists...
                    const desiredSongIndex = streamData.songs.findIndex((s) => s.id == audioId) // find its index

                    desiredSong.numStreams++ // increment streams

                    streamData.songs[desiredSongIndex] = desiredSong // update song data

                } else { // else...
                    // create a new stream object
                    desiredSong = {
                        id: audioId,
                        numStreams: 1
                    }

                    // add it to the stream data
                    streamData.songs.push(desiredSong)
                }

                // order the songs in descending order of streams
                const orderStreamSongs = streamData.songs.sort((a, b) => b.numStreams - a.numStreams)

                // copy the highest 10 into the mostStreamed array
                const mostStreamed = [...orderStreamSongs.slice(0, 10)]

                // get all the track info for these songs
                const mostStreamedPromises = mostStreamed.map(async (song: SongStream) => {
                    return await getTrack(song.id)
                });

                // wait for all promises to resolve
                const mostStreamedResults = await Promise.all(mostStreamedPromises);

                // flatten the array of arrays into a single array
                const allMostStreamedResults = mostStreamedResults.flat();

                // update the mostStreamed songs
                streamData.mostStreamed = allMostStreamedResults

                // update stream data for the user
                await setDoc(userRef, {
                    streamData: streamData
                }, { merge: true })

                // return the new number of streams
                return desiredSong.numStreams
            } else {
                let streamData = userData.streamData

                // create a new stream object
                const desiredSong = {
                    id: audioId,
                    numStreams: 1
                }


                // create a new stream data objext
                streamData = {
                    songs: [desiredSong],
                    mostStreamed: [],
                    playlists: streamData.playlists || [],
                    mostStreamedPlaylists: streamData.mostStreamedPlaylists || [],
                }

                // update stream data for the user
                await setDoc(userRef, {
                    streamData: streamData
                }, { merge: true })

                // return the new number of streams
                return desiredSong.numStreams
            }
        } else {
            // create a new stream object
            const desiredSong = {
                id: audioId,
                numStreams: 1
            }


            // create a new stream data objext
            let streamData = {
                songs: [desiredSong],
                mostStreamed: [],
                playlists: [],
                mostStreamedPlaylists: [],
            }

            // update stream data for the user
            await setDoc(userRef, {
                streamData: streamData
            }, { merge: true })

            // return the new number of streams
            return desiredSong.numStreams
        }
    }
}

// async function to check for document existence in firestore
const doesPlaylistExist = async (playlistId: string) => {
    const docRef = doc(db, "playlists", playlistId)
    const docSnap = await getDoc(docRef)
    return docSnap.exists()
}

export const addPlaylistPlay = async (playlistId: string, userId: string) => {
    // find the user on the db
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
        const userData = userSnap.data()
        let streamData: StreamData = userData.streamData // get the users stream data

        if (streamData) {
            if (streamData.playlists) { // if the user already has stream data
                // find the required playlists to update its plays
                let desiredPlaylist = streamData.playlists.filter((p) => p.id == playlistId)[0]

                if (desiredPlaylist) { // if it exists...
                    const desiredPlaylistIndex = streamData.playlists.findIndex((p) => p.id == playlistId) // find its index

                    desiredPlaylist.numPlays++ // increment plays

                    streamData.playlists[desiredPlaylistIndex] = desiredPlaylist // update playlist data

                } else { // else...
                    // create a new play object
                    desiredPlaylist = {
                        id: playlistId,
                        numPlays: 1
                    }

                    // add it to the play data
                    streamData.playlists.push(desiredPlaylist)
                }

                // order the songs in descending order of streams
                const orderPlaylistPlays = streamData.playlists.sort((a, b) => b.numPlays - a.numPlays)

                // filter and copy the highest 4 (that still exist) into the mostPlayed array
                let mostPlayed: PlaylistPlay[] = [...orderPlaylistPlays].filter((p) => doesPlaylistExist(p.id)).slice(0, 4)

                // get all the track info for these songs
                const mostPlayedPromises = mostPlayed.map(async (playlist: PlaylistPlay) => {
                    return { ...(await getPlaylist(playlist.id)), playlistId: playlist.id }
                });

                // wait for all promises to resolve
                const mostPlayedResults = await Promise.all(mostPlayedPromises);

                // flatten the array of arrays into a single array
                const allMostPlayedResults = mostPlayedResults.flat();

                // update the mostStreamed songs
                streamData.mostStreamedPlaylists = allMostPlayedResults

                // update stream data for the user
                await setDoc(userRef, {
                    streamData: streamData
                }, { merge: true })

                // return the new number of streams
                return desiredPlaylist.numPlays

            } else {
                // create a new stream object
                const desiredPlaylist = {
                    id: playlistId,
                    numPlays: 1
                }

                // create a new stream data objext
                streamData = {
                    playlists: [desiredPlaylist],
                    mostStreamedPlaylists: [],
                    mostStreamed: streamData.mostStreamed || [],
                    songs: streamData.songs || []
                }

                // update stream data for the user
                await setDoc(userRef, {
                    streamData: streamData
                }, { merge: true })

                // return the new number of streams
                return desiredPlaylist.numPlays
            }
        } else {
            // create a new stream object
            const desiredPlaylist = {
                id: playlistId,
                numPlays: 1
            }

            // create a new stream data objext
            let streamData = {
                playlists: [desiredPlaylist],
                mostStreamedPlaylists: [],
                mostStreamed: [],
                songs: []
            }

            // update stream data for the user
            await setDoc(userRef, {
                streamData: streamData
            }, { merge: true })

            // return the new number of streams
            return desiredPlaylist.numPlays
        }
    }
}


export const getUserStreamData = async (userId: string) => {
    // find the user on the db
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
        const userData = userSnap.data()
        let streamData: StreamData = userData.streamData // get the users stream data

        if (streamData && streamData.mostStreamedPlaylists) { // if the user already has stream data
            // get the currently existing most streamed playlists
            const currMostStreamed = streamData.mostStreamedPlaylists.filter(p => doesPlaylistExist(p?.playlistId))

            return { ...streamData, mostStreamedPlaylists: currMostStreamed }
        } else {
            return {}
        }
    }
}

export const likeSong = async (audioId: string, userId: string) => {
    // find the user on the db
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
        // get track data
        const trackData = await getTrack(audioId)

        // add to liked songs
        await setDoc(userRef, {
            likedSongs: arrayUnion(trackData)
        }, { merge: true })

        return true
    }
}

export const unlikeSong = async (audioId: string, userId: string) => {
    // find the user on the db
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
        const userData = userSnap.data()
        const likedSongs = userData.likedSongs

        // filter to get the liked songs excluding the one that is to be removed
        const newLikedSongs = likedSongs.filter((song: { id: string }) => song.id != audioId)

        // remove from liked songs
        await setDoc(userRef, {
            likedSongs: newLikedSongs
        }, { merge: true })

        return false
    }
}

export const getIsSongLiked = async (audioId: string, userId: string) => {
    // find the user on the db
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
        // get user's liked songs
        const userData = userSnap.data()
        const likedSongs = userData.likedSongs

        if (likedSongs) {
            let isLiked = false

            // find if song is in liked songs
            likedSongs.forEach((song: { id: string }) => {
                if (song.id == audioId) {
                    isLiked = true
                }
            });

            return isLiked
        } else {
            return false
        }
    }
}

export const getLikedSongs = async (userId: string) => {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
        // get user's liked songs
        const userData = userSnap.data()
        const likedSongs = userData.likedSongs

        return likedSongs
    }
}

export const searchUsers = async (displayName: string) => {
    const usersRef = collection(db, "users")

    // find each user that has the displayName contained in their displayName
    const q = query(usersRef)
    const querySnap = await getDocs(q)

    const users: { id: string }[] = []

    // find all users whose displayName contains the search query
    querySnap.forEach(async (user) => {
        const userData = user.data()

        if (userData.displayName.toLowerCase().includes(displayName)) {
            const userId = user.id

            // return user data
            users.push({ ...userData, id: userId })
        }
    })

    return users
}