import { PlayIcon, EllipsisVerticalIcon, PlusIcon, MinusCircleIcon, ShareIcon, MusicalNoteIcon } from "@heroicons/react/24/solid";
import { useEffect, useState } from "react";
import { addSongToQueue, setQueue } from "../../redux/audioSlice";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { showAppNotification } from "../../utilities/notification";
import RollingSpan from "../RollingSpan/RollingSpan";
import RollingTitleSpan from "../RollingTitleSpan/RollingTitleSpan";
import PlayingIndicator from "./PlayingIndicator";
import SongCardProps from "../../interfaces/props/SongCard";
import { SongCardType } from "../../interfaces/utility/SongCardType";
import { useNavigate } from "react-router-dom";

const SongCard = ({ audioId, title, artists, index, addSongToPlaylist, playSong, type, shouldShowRemoveButton, removeSongFromPlaylist }: SongCardProps) => {
    const [shouldShowOverlay, setShouldShowOverlay] = useState(false)
    const [shouldShowPopup, setShouldShowPopup] = useState(false)

    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const currAudioId = useAppSelector((state) => state.audio.audioId)

    // add song to queue
    const addToQueue = () => {
        dispatch(
            addSongToQueue({
                song: {
                    audioId: audioId,
                    title: title,
                    artists: artists
                }
            })
        )

        // show notification
        showAppNotification(`Added "${title}" to Queue 💿`)
    }

    // play current song
    const playCurrentSong = type == SongCardType.normal ? () => {
        dispatch(
            setQueue({
                newQueue: [{
                    audioId: audioId,
                    title: title,
                    artists: artists
                }]
            })
        )
    } : playSong

    // detect a click outside of the popup
    const clickOutOfPopup = (event: MouseEvent | PointerEvent) => {
        if (event.target) {
            const divId = event.target.closest('div').id // find the id of the closest div to the element clicked

            if (!divId.includes("popup")) { // if the clicked element is not in a popup element
                if (shouldShowPopup == true) { // and the popup is visible
                    setShouldShowPopup(false) // hide the popup
                }
            }
        }
    }

    const shareSong = async () => {
        let artistString = ""

        // put artists as a string from array
        artists.forEach((artist, index) => {
            if (artists.length == 0) {
                artistString = artist.name
            } else {
                if (index == artists.length - 1) {
                    artistString += `${artist.name}`
                } else {
                    artistString += `${artist.name}, `
                }
            }
        })

        const shareData = {
            url: `http://localhost:5173/track/${audioId}`,
            title: `${title} •  ${artistString}`
        }

        if (navigator.canShare(shareData)) { // share link with WebShare API if possible
            await navigator.share(shareData)
        } else { // copy the link to clipboard if not
            await navigator.clipboard.writeText(`${title} • ${artistString} •  Play now at: http://localhost:5173/track/${audioId}`)
            showAppNotification("Copied To Clipboard!")
        }
    }

    const viewSong = () => {
        navigate(`/track/${audioId}`)
    }

    useEffect(() => {
        document.addEventListener('click', clickOutOfPopup, true)

        return () => {
            document.removeEventListener('click', clickOutOfPopup, true)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shouldShowPopup])

    return (
        <div key={`${audioId}-@${index}`} id={`${audioId}-@${index}`}>
            <div className=" flex justify-between p-4 pb-2 pt-2 rounded-md" id={title}>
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
                            {
                                type == SongCardType.normal ?
                                    // NORMAL PICTURE & INDICATOR
                                    <div className=" flex items-center flex-row">
                                        {/* SHOWS CURRENTLY PLAYING TRACK INDICATOR */}
                                        {
                                            currAudioId == audioId ?
                                                <PlayingIndicator className="mr-2" />
                                                :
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
                                    :

                                    // PLAYLIST PICTURE & INDICATOR
                                    <div className="items-center grid grid-cols-2">
                                        {/* SHOWS CURRENTLY PLAYING TRACK INDICATOR */}
                                        {
                                            currAudioId == audioId ?
                                                <PlayingIndicator />
                                                :
                                                <span className="text-left">{index + 1}</span>
                                        }


                                        {/* ALBUM COVER */}
                                        <div>
                                            {shouldShowOverlay ?
                                                <div className=" w-12 h-12 rounded-sm bg-gray-700/60 absolute z-2 flex items-center justify-center">
                                                    <PlayIcon className=" h-5 w-5" />
                                                </div>
                                                : null}
                                            <img src={`http://localhost:3000/image/${audioId}/small`} className="w-12 rounded-sm"></img>
                                        </div>
                                    </div>
                            }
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
                <div className="flex flex-row text-gray-400 select-none">
                    <div className="relative">
                        <div role="button" id="popup-button" onClick={() => {
                            setShouldShowPopup(!shouldShowPopup) // show or hide the popup with the end button
                        }}>
                            <EllipsisVerticalIcon className="h-6 w-6 hover:text-blue-600" />
                        </div>
                        {
                            shouldShowPopup ?
                                <div className=" absolute z-10 bottom-full right-0 top-0 h-max w-max bg-slate-950 py-2 m-2 rounded-md" id="popup" onClick={() => {
                                    setShouldShowPopup(false) // close popup when an item is clicked
                                }}>
                                    {/* ADD TO QUEUE */}
                                    <div id="popup-item" role="button" onClick={addToQueue} className="m-2 flex flex-row hover:text-blue-400 items-center"
                                    >
                                        <div className="ml-2" id="popup-icon">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                <path fill-rule="evenodd" clip-rule="evenodd" d="M8.33364 7.5C8.85671 6.80362 9.16667 5.938 9.16667 5C9.16667 4.32558 9.00643 3.68858 8.72196 3.125H15.3125C15.8927 3.125 16.4491 3.35547 16.8593 3.7657C17.2695 4.17594 17.5 4.73234 17.5 5.3125C17.5 5.89266 17.2695 6.44906 16.8593 6.8593C16.4491 7.26953 15.8927 7.5 15.3125 7.5H8.33364ZM2.68306 9.55806C2.80027 9.44085 2.95924 9.375 3.125 9.375H16.875C17.0408 9.375 17.1997 9.44085 17.3169 9.55806C17.4342 9.67527 17.5 9.83424 17.5 10C17.5 10.1658 17.4342 10.3247 17.3169 10.4419C17.1997 10.5592 17.0408 10.625 16.875 10.625H3.125C2.95924 10.625 2.80027 10.5592 2.68306 10.4419C2.56585 10.3247 2.5 10.1658 2.5 10C2.5 9.83424 2.56585 9.67527 2.68306 9.55806ZM2.68306 12.6831C2.56585 12.8003 2.5 12.9592 2.5 13.125C2.5 13.2908 2.56585 13.4497 2.68306 13.5669C2.80027 13.6842 2.95924 13.75 3.125 13.75H16.875C17.0408 13.75 17.1997 13.6842 17.3169 13.5669C17.4342 13.4497 17.5 13.2908 17.5 13.125C17.5 12.9592 17.4342 12.8003 17.3169 12.6831C17.1997 12.5658 17.0408 12.5 16.875 12.5H3.125C2.95924 12.5 2.80027 12.5658 2.68306 12.6831ZM2.68306 15.8081C2.80027 15.6908 2.95924 15.625 3.125 15.625H16.875C17.0408 15.625 17.1997 15.6908 17.3169 15.8081C17.4342 15.9253 17.5 16.0842 17.5 16.25C17.5 16.4158 17.4342 16.5747 17.3169 16.6919C17.1997 16.8092 17.0408 16.875 16.875 16.875H3.125C2.95924 16.875 2.80027 16.8092 2.68306 16.6919C2.56585 16.5747 2.5 16.4158 2.5 16.25C2.5 16.0842 2.56585 15.9253 2.68306 15.8081Z" fill="currentColor" />
                                                <rect x="4.47917" y="2.5" width="1.04167" height="5" rx="0.520833" fill="currentColor" />
                                                <rect x="2.5" y="5.52083" width="1.04167" height="5" rx="0.520833" transform="rotate(-90 2.5 5.52083)" fill="currentColor" />
                                            </svg>
                                        </div>

                                        <span className="mx-2">Add To Queue</span>
                                    </div>

                                    {/* ADD TO PLAYLIST BUTTON */}
                                    <div role="button" id="popup-item" className="m-2 flex flex-row hover:text-blue-400 items-center" onClick={addSongToPlaylist}>
                                        <div className="ml-2" id="popup-icon">
                                            <PlusIcon className=" h-5 w-5" />
                                        </div>
                                        <span className="mx-2">Add Song To Playlist</span>
                                    </div>

                                    {/* SHARE BUTTON */}
                                    <div role="button" id="popup-item" className="m-2 flex flex-row hover:text-blue-400 items-center" onClick={shareSong}>
                                        <div className="ml-2" id="popup-icon">
                                            <ShareIcon className=" h-5 w-5" />
                                        </div>
                                        <span className="mx-2">Share Song</span>
                                    </div>

                                    {/* VIEW TRACK BUTTON */}
                                    <div role="button" id="popup-item" className="m-2 flex flex-row hover:text-blue-400 items-center" onClick={viewSong}>
                                        <div className="ml-2" id="popup-icon">
                                            <MusicalNoteIcon className=" h-5 w-5" />
                                        </div>
                                        <span className="mx-2">View Song</span>
                                    </div>

                                    {
                                        type == SongCardType.playlist ?
                                            (
                                                // REMOVE BUTTON
                                                shouldShowRemoveButton ?
                                                    <div role="button" id="popup-item" className="m-2 flex flex-row hover:text-blue-400 items-center" onClick={removeSongFromPlaylist}>
                                                        <div className="ml-2" id="popup-icon">
                                                            <MinusCircleIcon className=" h-5 w-5" />
                                                        </div>
                                                        <span className="mx-2">Remove From Playlist</span>
                                                    </div>
                                                    :
                                                    null
                                            )
                                            :
                                            null
                                    }
                                </div>
                                : null
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}
export default SongCard