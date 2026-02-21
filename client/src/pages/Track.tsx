import { useEffect, useState } from "react"
import Page from "../components/Page/Page"
import { useParams } from "react-router-dom"
import { PlayIcon, ShareIcon, } from "@heroicons/react/24/solid"
import Song from "../interfaces/utility/Song"
import { showAppNotification } from "../utilities/notification"
import axios from "axios"
import { setQueue } from "../redux/audioSlice"
import { useAppDispatch } from "../redux/hooks"

function Track() {
    const params = useParams()
    const dispatch = useAppDispatch()

    const [song, setSong] = useState<Song>()
    const [formattedDuration, setFormattedDuration] = useState("")
    const [artistString, setArtistString] = useState("")
    const [shouldShowOverlay, setShouldShowOverlay] = useState(false)

    const shareSong = async () => {
        const shareData = {
            url: `http://localhost:5173/track/${song?.id}`,
            title: `${song?.name} • ${artistString}`
        }

        if (navigator.canShare(shareData)) { // share link with WebShare API if possible
            await navigator.share(shareData)
        } else { // copy the link to clipboard if not
            await navigator.clipboard.writeText(`${song?.name} • ${artistString} • Play now at: http://localhost:5173/track/${song?.id}`)
            showAppNotification("Copied To Clipboard!")
        }
    }

    const playSong = () => {
        dispatch(
            setQueue({
                newQueue: [{
                    audioId: song?.id,
                    title: song?.name,
                    artists: song?.artists
                }]
            })
        )
    }

    // initialisation
    useEffect(() => {
        const init = async () => {
            if (params.audioId) {
                // get song details
                const response = await axios.get(`http://localhost:3000/track/${params.audioId}`)

                const song: Song = response.data

                setSong(song)

                // put artists as a string from array
                if (song.artists.length == 1) {
                    setArtistString(song.artists[0].name)
                } else {
                    let newArtistString = ""

                    song.artists.forEach((artist, index) => {
                        if (index == song.artists.length - 1) {
                            newArtistString += `${artist.name}`
                        } else {
                            newArtistString += `${artist.name}, `
                        }
                    })

                    setArtistString(newArtistString)
                }
            }
        }

        init()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.audioId])

    // format the duration
    useEffect(() => {
        if (song?.duration_ms) {
            const minutes: string = Math.floor(song.duration_ms / 60000).toString();
            let seconds: string = Math.floor(song.duration_ms % 60000).toString();


            if (seconds.length == 1) {
                seconds = "0" + seconds
            }

            setFormattedDuration(`${minutes}:${seconds[0]}${seconds[1]}`)
        }
    }, [song?.duration_ms])



    return (
        <Page title={song?.name}>
            <>
                <div className=" h-full overflow-y-auto">
                    <div className="grid m-4" style={{ gridTemplateColumns: "1fr 4fr", gridTemplateRows: "1fr", }}>
                        {/* TRACK COVER */}
                        <div role="button" className="relative" onMouseOver={() => {
                            setShouldShowOverlay(true)
                        }} onMouseLeave={() => {
                            setShouldShowOverlay(false)
                        }}
                            onClick={playSong}>
                            {shouldShowOverlay ?
                                <div className=" rounded-md bg-gray-700/60 absolute z-2 flex items-center justify-center"
                                    style={{
                                        width: "100%",
                                        height: "100%"
                                    }}
                                >
                                    <PlayIcon className=" h-20 w-20" />
                                </div>
                                : null}
                            <img src={`http://localhost:3000/image/${song?.id}`} className=" rounded-md"></img>
                        </div>
                        {/* SONG DETAILS */}
                        <div className="pl-4 text-left">
                            <h1 className="font-bold text-7xl pb-2 ">{song?.name}</h1>
                            <p className=" text-gray-400 pb-2 text-xl">{artistString} • {song?.album?.name} • {formattedDuration}</p>
                            {/* SHARE BUTTON */}
                            <div>
                                <div role="button" className=" flex items-center text-gray-400 hover:text-blue-400" onClick={shareSong}>
                                    <ShareIcon className="h-6 w-6 mx-2" />
                                    <div className=" ml-1 grid grid-cols-1">
                                        <p className="text-xl">Share</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        </Page >
    )
}

export default Track