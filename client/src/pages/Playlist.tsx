import { useEffect, useState } from "react"
import Page from "../components/Page/Page"
import { useNavigate, useParams } from "react-router-dom"
import axios from "axios"
import PlaylistType, { CreatorDetails } from "../interfaces/utility/Playlist"
import PlaylistSearchDialog from "../components/Playlist/PlaylistSearchDialog"
import { ArrowPathIcon, BookmarkIcon as BookmarkIconSolid, GlobeEuropeAfricaIcon, LockClosedIcon, MagnifyingGlassIcon, PencilIcon, PlusIcon, ShareIcon, TrashIcon, XMarkIcon } from "@heroicons/react/24/solid"
import { useAppDispatch, useAppSelector } from "../redux/hooks"
import Title from "../components/Title/Title"
import { getUserDetails } from "../utilities/firebase/firestore"
import { BookmarkIcon } from "@heroicons/react/24/outline"
import { showAppNotification } from "../utilities/notification"
import { addSongToQueue, removeSongFromQueue, setQueue, setShuffledQueue, updateCurrentIndex } from "../redux/audioSlice"
import ShuffleType from "../interfaces/utility/ShuffleType"
import { shuffleArray } from "../utilities/shuffle"
import ConfirmationDialog from "../components/Playlist/ConfirmationDialog"
import Song, { ReduxSong } from "../interfaces/utility/Song"
import AddToPlaylistSongCard from "../components/SongCards/AddToPlaylistSongCard"
import AddToPlaylistDialog from "../components/Playlist/AddToPlaylistDialog"
import SongCard from "../components/SongCards/SongCard"
import { SongCardType } from "../interfaces/utility/SongCardType"

function Playlist() {
    const params = useParams()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const user = useAppSelector((state) => state.user.user)
    const shuffleType = useAppSelector((state) => state.audio.shuffleType)
    const queue = useAppSelector((state) => state.audio.queue)

    const [playlist, setPlaylist] = useState<PlaylistType>()
    const [playlistRecommendations, setPlaylistRecommendations] = useState<Song[]>()
    const [isFetchingRecommendations, setIsFetchingRecommendations] = useState(false)
    const [playlistExists, setPlaylistExists] = useState(true)
    const [shouldShowSearchDialog, setShouldShowSearchDialog] = useState(false)
    const [shouldShowDeleteDialog, setShouldShowDeleteDialog] = useState(false)
    const [shouldShowDeleteSongDialog, setShouldShowDeleteSongDialog] = useState(false)
    const [currentSongForDeletion, setCurrentSongForDeletion] = useState<Song>()
    const [isSaved, setIsSaved] = useState(false)
    const [creatorDetails, setCreatorDetails] = useState<CreatorDetails | null>()
    const [hasPlaylistPlayed, setHasPlaylistPlayed] = useState(false)
    const [shouldShowAddSongDialog, setShouldShowAddSongDialog] = useState(false)
    const [currentSongForAddition, setCurrentSongForAddition] = useState<Song>()
    const [fomrattedPlaylistDuration, setFormattedPlaylistDuration] = useState("")
    const [searchVisible, setSearchVisible] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")

    // get the playlist that has been navigated to
    const getPlaylist = async () => {
        const response = await axios.get(`http://localhost:3000/playlist/${params.playlistId}`)

        if (response.data) {
            setPlaylist(response.data)
        } else {
            setPlaylistExists(false)
        }

        // check if the user has the playlist currently saved if they are not the creator
        if (user.uid != playlist?.creatorId) {
            const userPlaylistsResponse = await axios.get(`http://localhost:3000/user/playlists/${user.uid}`)
            const userPlaylists = userPlaylistsResponse.data

            userPlaylists.forEach((playlist: PlaylistType) => {
                if (playlist.playlistId == params.playlistId) {
                    setIsSaved(true) // if the playlist is saved set the boolean to true
                }
            })
        }
    }

    useEffect(() => {
        const getDetails = async () => {
            if (playlist) {
                // get the creator details for the current playlist
                const creator = await getUserDetails(playlist.creatorId)
                setCreatorDetails(creator)

                // get the playlists duration
                let currTotDurMs = 0

                playlist.songs.forEach(song => {
                    if (song.duration_ms) {
                        currTotDurMs += song.duration_ms
                    }
                })

                // format the playlist's duration
                const hours: string = Math.floor((currTotDurMs / (1000 * 60 * 60)) % 24).toString();
                let minutes: string = Math.floor((currTotDurMs / (1000 * 60)) % 60).toString();
                let seconds: string = Math.floor((currTotDurMs / 1000) % 60).toString();

                if (seconds.length == 1) {
                    seconds = "0" + seconds
                }

                if (minutes.length == 1) {
                    minutes = "0" + minutes
                }

                setFormattedPlaylistDuration(`${hours}:${minutes}:${seconds}`)
            }
        }

        getDetails()
    }, [playlist])

    // initialisation
    useEffect(() => {
        if (params.playlistId) {
            getPlaylist().then(() => {
                getPlaylistRecommendations()
            })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.playlistId])

    // add song to playlist
    const addSongToPlaylist = async (song: Song) => {
        if (playlist) { // define function when playlist has been loaded and exists
            // update playlist on database
            const response = await axios.put(
                'http://localhost:3000/update/playlist/addSong',
                {
                    playlistId: params.playlistId,
                    songId: song.id
                }
            )

            // update playlist on client side
            const newSong = response.data

            if (newSong) {
                let insertIndex = 0

                if (shuffleType == ShuffleType.shuffle) {
                    insertIndex = Math.floor(Math.random() * playlist.songs.length) // choose a random index if on shuffle
                } else if (playlist.songs.length > 1) { // if the playlist already has a song in it
                    // find the new index to insert the song into 
                    const lastPlaylistSongId = playlist.songs[playlist.songs.length - 1].id
                    insertIndex = queue.findIndex(s => s.audioId == lastPlaylistSongId) + 1
                }

                // add new song to queue at specified index
                dispatch(addSongToQueue({
                    song: {
                        audioId: newSong.id,
                        title: newSong.name,
                        artists: newSong.artists,
                    },
                    newIndex: insertIndex
                }))

                // update playlist - this method is required as react will only update when the reference is updated
                setPlaylist({
                    description: playlist.description,
                    title: playlist.title,
                    imageUrl: playlist.imageUrl,
                    creatorId: playlist.creatorId,
                    playlistId: playlist.playlistId,
                    public: playlist.public,
                    type: playlist.type,
                    songs: [...playlist.songs, newSong],
                    collaboratorIds: playlist.collaboratorIds,
                    collaborators: playlist.collaborators
                })

                showAppNotification(`Added "${song.name}" To Playlist 💿`)
            } else {
                // show error notification
                showAppNotification(`Error Adding "${song.name}" To Playlist 💿`)
            }
        }
    }

    const deleteSongFromPlaylist = async () => {
        if (playlist && currentSongForDeletion) { // define function when playlist has been loaded and exists

            // update playlist on database
            const response = await axios.put(
                'http://localhost:3000/update/playlist/removeSong',
                {
                    playlistId: params.playlistId,
                    songId: currentSongForDeletion.id
                }
            )

            // update playlist on client side
            const newSong = response.data

            if (newSong) {
                const index = playlist.songs.findIndex(s => s.id == currentSongForDeletion.id) // find index of song in playlist

                const currPlaylist = playlist
                currPlaylist.songs.splice(index, 1) // delete song from playlist

                // remove song from queue
                dispatch(
                    removeSongFromQueue({
                        index: index
                    })
                )

                // update playlist
                setPlaylist(currPlaylist)

                setShouldShowDeleteSongDialog(false)

                showAppNotification(`Removed "${currentSongForDeletion.name}" To Playlist 💿`)
            } else {
                // show error notification
                showAppNotification(`Error Adding "${currentSongForDeletion.name}" To Playlist 💿`)
            }
        }
    }

    const deletePlaylist = async () => {
        // delete playlist
        await axios.delete(`http://localhost:3000/delete/playlist`, {
            data: {
                playlistId: params.playlistId,
                userId: user.uid
            }
        })

        // show successful deletion notification
        showAppNotification(`Deleted Playlist 🗑️`)

        navigate("/library")
    }

    // save a playlist to a user's library
    const saveToLibrary = async () => {
        await axios.put(`http://localhost:3000/save/playlist`, {
            playlistId: params.playlistId,
            userId: user.uid
        })

        setIsSaved(true)

        // show save notification
        showAppNotification(`Playlist Added To Library`)
    }

    // remove a playlist from a user's library
    const removeFromLibrary = async () => {
        await axios.put(`http://localhost:3000/remove/playlist`, {
            playlistId: params.playlistId,
            userId: user.uid
        })

        setIsSaved(false)

        // show removed notification
        showAppNotification(`Playlist Removed From Library`)
    }

    // play current song
    const playCurrentSong = async (index: number) => {
        // log a playlist play
        if (!hasPlaylistPlayed) {
            const data = {
                playlistId: params.playlistId,
                userId: user.uid
            }

            // send post request to server
            await axios.post(
                'http://localhost:3000/interactions/playlistPlay',
                data
            )

            // the playlist has been played
            setHasPlaylistPlayed(true)
        }

        if (playlist) {
            // simplify all of the song data for the playlist
            const playlistQueue: ReduxSong[] = playlist.songs.map(song => {
                return {
                    audioId: song.id,
                    artists: song.artists,
                    title: song.name
                }
            })

            if (shuffleType == ShuffleType.noShuffle) {
                // add the songs to the queue
                dispatch(setQueue({ newQueue: playlistQueue }))

                // set the songs index to the current index
                dispatch(
                    updateCurrentIndex({ newIndex: index })
                )
            } else { // shuffle all the songs
                const copiedQueue: unknown[] = []

                // copy all the songs after the currently playing one into the array
                playlistQueue.map((song, songIndex) => {
                    if (songIndex != index) {
                        copiedQueue.push(song)
                    }
                })

                // shuffle them
                const newShuffle = shuffleArray(copiedQueue)

                // add the currently playing song to the front of the queue
                newShuffle.unshift(playlistQueue[index])

                dispatch(setShuffledQueue({ newQueue: newShuffle }))

                // set the songs index to the first song
                dispatch(
                    updateCurrentIndex({ newIndex: 0 })
                )
            }
        }
    }

    // get playlist recommendations
    const getPlaylistRecommendations = async () => {
        if (playlist) {
            setIsFetchingRecommendations(true)
            const audioIds: string[] = []

            // put all the audiIds in an array to send to the server
            playlist.songs.forEach((song) => {
                audioIds.push(song.id)
            })

            const response = await axios.post(
                "http://localhost:3000/recommendations/playlist",
                {
                    audioIds: audioIds
                }
            )

            // set the recommendations sent from the server
            setPlaylistRecommendations([...response.data])
            setIsFetchingRecommendations(false)
        }
    }

    const sharePlaylist = async () => {
        if (playlist) {
            const shareData = {
                url: `http://localhost:5173/playlist/${params.playlistId}`,
                title: `${playlist.title} • ${creatorDetails?.displayName} • ${playlist.description}`,
            }

            if (navigator.canShare(shareData)) { // share link with WebShare API if possible
                await navigator.share(shareData)
            } else { // copy the link to clipboard if not
                await navigator.clipboard.writeText(`${playlist.title} • ${creatorDetails?.displayName} • ${playlist.description} • Play now at: http://localhost:5173/playlist/${params.playlistId}`)
                showAppNotification("Copied To Clipboard!")
            }
        }
    }

    // search for a song in the playlist
    const search = () => {
        const foundSong = playlist?.songs.find((song) => song.name.toLowerCase() == searchQuery.toLowerCase() || song.name.toLowerCase().includes(searchQuery.toLowerCase())) // find the song in the playlist

        if (foundSong) {
            const songElement = document.getElementById(foundSong.name) // find the song element

            if (songElement) {
                // scroll to the song element
                songElement.scrollIntoView({ behavior: "smooth", block: "center" })
                songElement.style.outline = "2px solid #60a5fa" // highlight song 
                setTimeout(() => songElement.style.outline = "", 1000) // remove highlight after 2 seconds
            }
        } else {
            showAppNotification("No Song Found 🚫", 2000)
        }
    }

    // get playlist recommendations everytime a song is added/removed
    useEffect(() => {
        getPlaylistRecommendations()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playlist?.songs])

    if (playlist && playlist.public || (playlist && (user.uid == playlist.creatorId || playlist.collaboratorIds?.includes(user.uid)))) {
        return (
            <Page title={playlist.title}>
                <>
                    <div className=" h-full overflow-y-auto">
                        {/* SEARCH BAR */}
                        {searchVisible ?
                            <div className=" flex flex-col justify-start items-start m-8">
                                <div className="flex flex-row justify-center w-full">
                                    <input id="searchBox" className="pt-2 pb-2 pl-4 pr-4 rounded-l-md w-full" placeholder="Search your playlist..." type="text" value={searchQuery} onChange={(e) => {
                                        setSearchQuery(e.target.value) // update search query
                                    }}
                                        onKeyDown={(event) => {
                                            // search if enter key pressed
                                            if (event.key == "Enter") {
                                                search()
                                            }
                                        }}
                                    ></input>
                                    <button onClick={search} className=" rounded-l-none ">Search</button>

                                    <div role="button" onClick={() => {
                                        // close search bear
                                        setSearchVisible(false)
                                    }}>
                                        <XMarkIcon className=" h-6 w-6 mx-4 my-3 text-gray-400 hover:text-blue-400 items-center " />
                                    </div>
                                </div>
                            </div>
                            : null}
                        <div id="top" className="grid m-4" style={{ gridTemplateColumns: "1fr 4fr 0.05fr", gridTemplateRows: "1fr", }}>
                            {/* PLAYLIST COVER */}
                            <div style={{
                                backgroundImage: `url(${playlist.imageUrl})`,
                                backgroundPosition: "center",
                                backgroundSize: "cover"
                            }} className=" rounded-md aspect-square "></div>

                            {/* PLAYLIST DETAILS */}
                            <div className="pl-4 text-left">
                                <h1 className="font-bold text-7xl pb-2 "
                                    style={{
                                        maxWidth: "48rem",
                                        textOverflow: "ellipsis",
                                        overflow: "hidden",
                                        whiteSpace: "nowrap"
                                    }}
                                >{playlist.title}</h1>
                                <p className=" text-gray-400 pb-2 text-xl" style={{
                                    maxWidth: "48rem",
                                    textOverflow: "ellipsis",
                                    overflow: "hidden",
                                    whiteSpace: "nowrap"
                                }}>{playlist.description}</p>
                            </div>

                            {/* SEARCH ICON */}
                            <div role="button" onClick={() => {
                                // open search bear
                                setSearchVisible(!searchVisible)
                            }}>
                                <MagnifyingGlassIcon className=" h-6 w-6 m-4 text-gray-400 hover:text-blue-400 items-center " />
                            </div>
                        </div>

                        <div className="flex flex-row justify-between items-center">
                            {/* PLAYLIST ICONS */}
                            <div className="flex flex-row mx-4 items-center">
                                {/* PUBLICITY INDICATOR */}
                                <div>
                                    {playlist.public ?
                                        <div className="flex flex-row items-center">
                                            <GlobeEuropeAfricaIcon className="h-4 w-4 text-green-500 mr-1" />
                                            <p className="text-gray-400 text-xs">Public</p>
                                        </div>
                                        : <div className="flex flex-row items-center">
                                            <LockClosedIcon className="h-4 w-4 text-blue-500 mr-1" />
                                            <p className="text-gray-400 text-xs">Private</p>
                                        </div>}
                                </div>

                                {/* SEPARATOR */}
                                <div className="mx-1">
                                    <p className="text-gray-700">•</p>
                                </div>

                                {/* CREATOR DETAILS */}
                                <div>
                                    <div className=" flex items-center">
                                        <img alt="profile image" src={creatorDetails?.photoURL} className=" rounded-full h-4" referrerPolicy="no-referrer"></img>
                                        <div className=" ml-1 grid grid-cols-1">
                                            <p className=" text-gray-400 text-xs">{creatorDetails?.displayName}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* SEPARATOR */}
                                <div className="mx-1">
                                    <p className="text-gray-700">•</p>
                                </div>

                                <p className="text-gray-400 text-xs">{fomrattedPlaylistDuration}</p>

                                {/* SEPARATOR */}
                                <div className="mx-1">
                                    <p className="text-gray-700">•</p>
                                </div>

                                {/* SHARE BUTTON */}
                                <div>
                                    <div role="button" className=" flex items-center text-gray-400 hover:text-blue-400" onClick={sharePlaylist}>
                                        <ShareIcon className="h-4 w-4" />
                                        <div className=" ml-1 grid grid-cols-1">
                                            <p className=" text-xs">Share</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* PLAYLIST ACTIONS */}

                            {user.uid == playlist.creatorId ?
                                <div className="flex flex-row items-center mx-4">
                                    {/* EDIT */}
                                    <div className="flex flex-row items-center text-gray-400 hover:text-blue-400" role="button" onClick={() => {
                                        navigate(`/edit/playlist/${params.playlistId}`, {
                                            state: {
                                                playlist: playlist
                                            }
                                        })
                                    }}>
                                        <PencilIcon className="h-4 pr-2" />
                                        <span>Edit</span>
                                    </div>

                                    {/* SEPARATOR */}
                                    <div className="mx-1">
                                        <p className="text-gray-700">•</p>
                                    </div>

                                    {/* DELETE */}
                                    <div className="flex flex-row items-center text-gray-400 hover:text-red-600" role="button" onClick={() => {
                                        setShouldShowDeleteDialog(true) // show delete dialog
                                    }}>
                                        <TrashIcon className="h-4 pr-2" />
                                        <span>Delete</span>
                                    </div>
                                </div>
                                : null}

                            {playlist.collaboratorIds?.includes(user.uid) ?
                                <div className="flex flex-row items-center mx-4">
                                    {/* EDIT */}
                                    <div className="flex flex-row items-center text-gray-400 hover:text-blue-400" role="button" onClick={() => {
                                        navigate(`/edit/playlist/${params.playlistId}`, {
                                            state: {
                                                playlist: playlist
                                            }
                                        })
                                    }}>
                                        <PencilIcon className="h-4 pr-2" />
                                        <span>Edit</span>
                                    </div>
                                </div>
                                : null}

                            {
                                user.uid != playlist.creatorId && !playlist.collaboratorIds?.includes(user.uid) ?
                                    isSaved ?
                                        // REMOVE SONG FROM LIBRARY
                                        <div className="flex flex-row mx-4 items-center hover:text-blue-400" role="button" onClick={removeFromLibrary}>
                                            <BookmarkIconSolid className="h-4 pr-2" />
                                            <span>Remove From Library</span>
                                        </div>
                                        :
                                        // ADD SONG TO LIBRARY
                                        <div className="flex flex-row mx-4 items-center hover:text-blue-400" role="button" onClick={saveToLibrary}>
                                            <BookmarkIcon className="h-4 pr-2" />
                                            <span>Add To Library</span>
                                        </div>
                                    : null
                            }

                            {/* DELETE PLAYLIST DIALOG */}
                            {shouldShowDeleteDialog ?
                                <ConfirmationDialog
                                    title="Confirm Playlist Deletion"
                                    completeAction={deletePlaylist}
                                    cancelAction={() => {
                                        setShouldShowDeleteDialog(false) // close dialog
                                    }}
                                    completeActionBtnText="Delete"
                                    cancelActionBtnText="Cancel"
                                    completeActionBtnColour="red"
                                    cancelActionBtnColour="blue" />
                                : null}

                            {/* DELETE SONG DIALOG */}
                            {shouldShowDeleteSongDialog ?
                                <ConfirmationDialog
                                    title={`Remove "${currentSongForDeletion?.name}" From Playlist`}
                                    completeAction={deleteSongFromPlaylist}
                                    cancelAction={() => {
                                        setShouldShowDeleteSongDialog(false) // close dialog
                                    }}
                                    completeActionBtnText="Remove"
                                    cancelActionBtnText="Cancel"
                                    completeActionBtnColour="red"
                                    cancelActionBtnColour="blue" />
                                : null}

                            {/* ADD SONG DIALOG */}
                            {shouldShowAddSongDialog ?
                                <AddToPlaylistDialog
                                    closeDialog={() => {
                                        setShouldShowAddSongDialog(false)
                                    }}
                                    song={currentSongForAddition}
                                />
                                : null}
                        </div>

                        {
                            user.uid == playlist.creatorId || playlist.collaboratorIds?.includes(user.uid) ?
                                // ADD SONG TO PLAYLIST BUTTON
                                <div className="m-4">
                                    <button className="flex flex-row items-center justify-center rounded-full" onClick={() => {
                                        setShouldShowSearchDialog(true)
                                    }}>
                                        <PlusIcon className="w-6 h-6 mr-2" />
                                        <p>Add Songs To This Playlist</p>
                                    </button>

                                    {/* SEARCH DIALOG TO ADD NEW SONGS */}
                                    {shouldShowSearchDialog ? <PlaylistSearchDialog
                                        closeDialog={() => {
                                            setShouldShowSearchDialog(false)
                                        }}

                                        addSongToPlaylist={addSongToPlaylist}
                                    /> : null}
                                </div>
                                : null
                        }

                        {/* LIST OF PLAYLIST SONGS */}
                        <div className="m-4">
                            {
                                playlist?.songs.map((song, index) => {
                                    return (
                                        <SongCard
                                            type={SongCardType.playlist}
                                            playSong={async () => {
                                                await playCurrentSong(index)
                                            }}
                                            removeSongFromPlaylist={() => {
                                                setCurrentSongForDeletion(song)
                                                setShouldShowDeleteSongDialog(true)
                                            }}
                                            addSongToPlaylist={() => {
                                                setCurrentSongForAddition(song)
                                                setShouldShowAddSongDialog(true)
                                            }}
                                            shouldShowRemoveButton={user.uid == playlist.creatorId || playlist.collaboratorIds?.includes(user.uid) ? true : false}
                                            audioId={song.id}
                                            title={song.name}
                                            artists={song.artists}
                                            index={index} />
                                    )
                                })
                            }
                        </div>
                        {
                            user.uid == playlist.creatorId || playlist.collaboratorIds?.includes(user.uid) ?
                                <div className="mx-4 flex flex-col items-start">
                                    <div className="flex flex-row justify-between items-center w-full">
                                        <div>
                                            <h2 className="font-bold text-xl">Playlist Recommendations</h2>
                                        </div>

                                        <div>
                                            <button className=" flex flex-row rounded-full" disabled={isFetchingRecommendations} onClick={async () => {
                                                await getPlaylistRecommendations()
                                            }}>
                                                <ArrowPathIcon className=" w-6 h-6 mr-2" />
                                                {isFetchingRecommendations ? "Refreshing Recommendations..." : "Refresh Recommendations"}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-center justify-center w-full">
                                        {
                                            playlistRecommendations && playlistRecommendations?.length > 0 ?

                                                playlistRecommendations.map((song, index) => {
                                                    return (
                                                        <AddToPlaylistSongCard
                                                            audioId={song.id}
                                                            title={song.name}
                                                            artists={song.artists}
                                                            index={index}
                                                            addSongToPlaylist={async () => {
                                                                await addSongToPlaylist(song)
                                                            }} />
                                                    )
                                                })
                                                :
                                                <div className="p-12">
                                                    <span className=" text-lg">No Recommendations, Try Refreshing</span>
                                                </div>
                                        }
                                    </div>
                                </div>
                                : null
                        }

                    </div>
                </>
            </Page >
        )
    } else if (!playlistExists) {
        return (
            <Page title="This Playlist No Longer Exists">
                <div className=" text-center">
                    <Title title="This Playlist No Longer Exists" />
                </div>
            </Page>
        )
    } else if (playlist && !playlist.public && playlist?.creatorId != user.uid) { // error page shown because user doesn't have access to page
        return (
            <Page title="Sorry You Do Not Have Access To This Playlist">
                <div className=" text-center">
                    <Title title="Sorry You Do Not Have Access To This Playlist" />
                </div>
            </Page>
        )
    } else {
        return (
            <Page>
                <div>
                    Loading playlist...
                </div>
            </Page>
        )
    }
}

export default Playlist