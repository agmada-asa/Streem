import { useEffect, useState } from "react"
import Page from "../components/Page/Page"
import axios from "axios"
import PlaylistType, { CreatorDetails } from "../interfaces/utility/Playlist"
import { GlobeEuropeAfricaIcon, LockClosedIcon, MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/solid"
import { useAppDispatch, useAppSelector } from "../redux/hooks"
import { getUserDetails } from "../utilities/firebase/firestore"
import { removeSongFromQueue, setQueue, setShuffledQueue, updateCurrentIndex } from "../redux/audioSlice"
import ShuffleType from "../interfaces/utility/ShuffleType"
import { shuffleArray } from "../utilities/shuffle"
import Song, { ReduxSong } from "../interfaces/utility/Song"
import ConfirmationDialog from "../components/Playlist/ConfirmationDialog"
import { showAppNotification } from "../utilities/notification"
import AddToPlaylistDialog from "../components/Playlist/AddToPlaylistDialog"
import SongCard from "../components/SongCards/SongCard"
import { SongCardType } from "../interfaces/utility/SongCardType"
import { useNavigate } from "react-router-dom"

function LikedSongs() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const likedSongsImgUrl = "https://firebasestorage.googleapis.com/v0/b/streem-dev-0001.appspot.com/o/public%2Fliked%20songs.png?alt=media&token=8834531f-567a-4f07-adf5-498aa436b03f"

    const user = useAppSelector((state) => state.user.user)
    const shuffleType = useAppSelector((state) => state.audio.shuffleType)

    const [playlist, setPlaylist] = useState<PlaylistType>()
    const [creatorDetails, setCreatorDetails] = useState<CreatorDetails | null>()
    const [shouldShowDeleteSongDialog, setShouldShowDeleteSongDialog] = useState(false)
    const [shouldShowAddSongDialog, setShouldShowAddSongDialog] = useState(false)
    const [currentSongForDeletion, setCurrentSongForDeletion] = useState<Song>()
    const [currentSongForAddition, setCurrentSongForAddition] = useState<Song>()
    const [fomrattedPlaylistDuration, setFormattedPlaylistDuration] = useState("")
    const [searchVisible, setSearchVisible] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")

    // get the playlist that has been navigated to
    const getPlaylist = async () => {
        const response = await axios.get(`http://localhost:3000/user/likedSongs/${user.uid}`)

        if (response.data) {
            const newPlaylist: PlaylistType = {
                description: "Your liked songs",
                public: false,
                creatorId: user.uid,
                title: "Liked Songs",
                type: "user",
                imageUrl: likedSongsImgUrl,
                songs: response.data,
                playlistId: "liked_songs"
            }
            setPlaylist(newPlaylist)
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

    useEffect(() => {
        if (playlist == null) {
            getPlaylist()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playlist])

    // play current song
    const playCurrentSong = async (index: number) => {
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

    const unlikeSong = async () => {
        if (playlist && currentSongForDeletion) { // define function when playlist has been loaded and exists

            // unlike song
            await axios.post("http://localhost:3000/interactions/song/unlike", {
                audioId: currentSongForDeletion.id,
                userId: user.uid
            })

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

            showAppNotification(`Removed "${currentSongForDeletion.name}" From Liked Songs 💿`)
        }
    }

    // search for a song in liked songs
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

    if (playlist) {
        return (
            <Page title="Liked Songs">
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
                                    <button onClick={search} className=" rounded-l-none">Search</button>

                                    <div role="button" onClick={() => {
                                        // close search bear
                                        setSearchVisible(false)
                                    }}>
                                        <XMarkIcon className=" h-6 w-6 mx-4 my-3 text-gray-400 hover:text-blue-400 items-center " />
                                    </div>
                                </div>
                            </div>
                            : null}

                        <div className="grid m-4" style={{ gridTemplateColumns: "1fr 4fr 0.05fr", gridTemplateRows: "1fr", }}>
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
                            </div>

                        </div>

                        {/* DELETE SONG DIALOG */}
                        {shouldShowDeleteSongDialog ?
                            <ConfirmationDialog
                                title={`Remove "${currentSongForDeletion?.name}" From Liked Songs`}
                                completeAction={unlikeSong}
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

                        {/* LIST OF PLAYLIST SONGS */}
                        <div className="m-4">
                            {
                                playlist.songs.length > 0 ? (
                                    playlist?.songs.map((song, index) => {
                                        return (
                                            <SongCard
                                                type={SongCardType.playlist}
                                                playSong={async () => {
                                                    await playCurrentSong(index)
                                                }}
                                                audioId={song.id}
                                                title={song.name}
                                                artists={song.artists}
                                                index={index}
                                                shouldShowRemoveButton={true}
                                                removeSongFromPlaylist={() => {
                                                    setCurrentSongForDeletion(song)
                                                    setShouldShowDeleteSongDialog(true)
                                                }}
                                                addSongToPlaylist={() => {
                                                    setCurrentSongForAddition(song)
                                                    setShouldShowAddSongDialog(true)
                                                }}
                                            />
                                        )
                                    })
                                ) : <>
                                    {/* WELCOME GREETING */}
                                    <div className="bg-slate-950 rounded-lg p-4 h-72 w-full flex flex-col items-center justify-center">
                                        <h2 className=" text-2xl font-bold">You Don't Have Any Liked Songs</h2>
                                        <button className=" m-2" onClick={() => {
                                            navigate("/search")
                                        }}>Find some songs you'll love</button>
                                    </div>
                                </>
                            }
                        </div>
                    </div>
                </>
            </Page >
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

export default LikedSongs