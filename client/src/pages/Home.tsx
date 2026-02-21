import axios from "axios";
import Page from "../components/Page/Page";
import Title from "../components/Title/Title";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { useEffect, useState } from "react";
import Song, { ReduxSong } from "../interfaces/utility/Song";
import ShuffleType from "../interfaces/utility/ShuffleType";
import { setQueue, updateCurrentIndex, setShuffledQueue } from "../redux/audioSlice";
import { shuffleArray } from "../utilities/shuffle";
import PlaylistType from "../interfaces/utility/Playlist";
import PlaylistCoverCard from "../components/Playlist/PlaylistCoverCard";
import AddToPlaylistDialog from "../components/Playlist/AddToPlaylistDialog";
import SongCard from "../components/SongCards/SongCard";
import { SongCardType } from "../interfaces/utility/SongCardType";
import { useNavigate } from "react-router-dom";

function Home() {
    const user = useAppSelector((state) => state.user.user)
    const shuffleType = useAppSelector((state) => state.audio.shuffleType)

    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const [mostStreamed, setMostStreamed] = useState<Song[]>()
    const [mostStreamedPlaylists, setMostStreamedPlaylists] = useState<PlaylistType[]>()
    const [shouldShowAddSongDialog, setShouldShowAddSongDialog] = useState(false)
    const [currentSongForAddition, setCurrentSongForAddition] = useState<Song>()

    const getStreamData = async () => {
        // get streamData from server
        const response = await axios.get(`http://localhost:3000/user/streamData/${user.uid}`)
        const data = response.data

        setMostStreamed(data.mostStreamed)
        setMostStreamedPlaylists(data.mostStreamedPlaylists)
    }

    const playCurrentSong = (index: number, currentPlaylist: Song[]) => {
        // simplify all of the song data for the playlist
        const playlistQueue: ReduxSong[] = currentPlaylist.map(song => {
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

    // initialisation to get a user's streaming data
    useEffect(() => {
        const init = async () => {
            // get the user's streaming data
            await getStreamData()
        }

        init()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <Page title="Home">
            <div className=" overflow-y-auto">
                <Title title="Home" />
                <div className="grid grid-cols-2 gap-4 m-4">
                    {
                        mostStreamed ?
                            <>
                                {/* MOST STREAMED SONGS */}
                                < div className=" text-left">
                                    <h2 className=" text-2xl font-bold">Your Most Streamed Songs</h2>
                                    {
                                        mostStreamed?.map((song, index) => {
                                            return (
                                                <SongCard
                                                    type={SongCardType.streamData}
                                                    audioId={song.id}
                                                    title={song.name}
                                                    artists={song.artists}
                                                    index={index}
                                                    playSong={() => {
                                                        playCurrentSong(index, mostStreamed)
                                                    }}
                                                    addSongToPlaylist={() => {
                                                        setCurrentSongForAddition(song)
                                                        setShouldShowAddSongDialog(true)
                                                    }}
                                                />
                                            )
                                        })
                                    }
                                </div>
                            </>
                            :
                            // WELCOME GREETING
                            <div className="bg-slate-950 rounded-lg p-4 m-8 h-96 flex flex-col items-center justify-center">
                                <h2 className=" text-2xl font-bold">Welcome To Streem!</h2>
                                <button className=" m-2 rounded-full" onClick={() => {
                                    navigate("/search")
                                }}>Why not search for your favourite track?</button>
                            </div>
                    }

                    {
                        mostStreamedPlaylists ?
                            <>
                                {/* MOST PLAYED PLAYLISTS */}
                                <div className=" text-left">
                                    <h2 className=" text-2xl font-bold">Your Most Played Playlists</h2>
                                    <div className=" grid grid-cols-2 gap-3">
                                        {
                                            mostStreamedPlaylists?.map((playlist, index) => {
                                                return (
                                                    <PlaylistCoverCard
                                                        playlistId={playlist.playlistId}
                                                        index={index}
                                                        title={playlist.title}
                                                        imageUrl={playlist.imageUrl} />
                                                )
                                            })
                                        }
                                    </div>
                                </div>
                            </>
                            :
                            // WELCOME GREETING
                            <div className="bg-slate-950 rounded-lg p-4 m-8 h-96 flex flex-col items-center justify-center">
                                <h2 className=" text-2xl font-bold">Wanna Make A Playlist?</h2>
                                <button className="m-2 rounded-full"onClick={() => {
                                    navigate("/new/playlist")
                                }}>Make A Playlist</button>
                            </div>
                    }
                </div>

                {/* ADD SONG DIALOG */}
                {
                    shouldShowAddSongDialog ?
                        <AddToPlaylistDialog
                            closeDialog={() => {
                                setShouldShowAddSongDialog(false)
                            }}
                            song={currentSongForAddition}
                        />
                        : null
                }
            </div>
        </Page >
    )
}

export default Home
