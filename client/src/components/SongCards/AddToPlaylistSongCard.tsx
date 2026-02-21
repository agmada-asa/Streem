import { useState } from "react"
import SongCardProps from "../../interfaces/props/SongCard"
import RollingSpan from "../RollingSpan/RollingSpan"
import RollingTitleSpan from "../RollingTitleSpan/RollingTitleSpan"
import { PlayIcon, PlusIcon } from "@heroicons/react/24/solid"
import { useAppDispatch, useAppSelector } from "../../redux/hooks"
import { setQueue } from "../../redux/audioSlice"
import PlayingIndicator from "./PlayingIndicator"

const AddToPlaylistSongCard = ({ audioId, title, artists, index, addSongToPlaylist }: SongCardProps) => {
    const [shouldShowOverlay, setShouldShowOverlay] = useState(false)
    const dispatch = useAppDispatch()
    const currAudioId = useAppSelector((state) => state.audio.audioId)

    // play current song
    const playCurrentSong = () => {
        dispatch(
            setQueue({
                newQueue: [{
                    audioId: audioId,
                    title: title,
                    artists: artists
                }]
            })
        )
    }

    return (
        <div className=" flex flex-row justify-between items-center p-4 pb-2 pt-2 w-full" key={`${audioId}-@${index}`} id={`${audioId}-@${index}`}>
            {/* TRACK INFO */}
            <div className="flex">
                {/* SONG CREDITS */}
                <div className="pr-4" role="button" onMouseOver={() => {
                    setShouldShowOverlay(true)
                }} onMouseLeave={() => {
                    setShouldShowOverlay(false)
                }}
                    onClick={playCurrentSong}
                >
                    <div className="relative">
                        <div className=" flex items-center flex-row">
                            {/* SHOWS CURRENTLY PLAYING TRACK INDICATOR */}
                            {
                                currAudioId == audioId ?
                                    <PlayingIndicator className="mr-2" /> :
                                    <div className="w-2 h-2 mr-2 rounded-full bg-transparent" />
                            }
                            {/* ALBUM COVER */}
                            <div>
                                {shouldShowOverlay ?
                                    <div className="w-12 h-12 rounded-sm bg-gray-700/60 absolute z-2 flex items-center justify-center">
                                        <PlayIcon className=" h-5 w-5" />
                                    </div>
                                    : null}
                                <img src={`http://localhost:3000/image/${audioId}/small`} className="w-12 rounded-sm"></img>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex">
                    <div className="grid text-left pr-2">
                        <RollingTitleSpan title={title} widthStyle="w-80" />
                        <RollingSpan artists={artists} widthStyle="max-w-80" />
                    </div>
                </div>
            </div>

            {/* END BUTTONS */}
            <button className=" ml-8 flex flex-row items-center p-2 rounded-full " onClick={addSongToPlaylist}>
                <PlusIcon className=" h-4" />
            </button>
        </div>
    )
}

export default AddToPlaylistSongCard