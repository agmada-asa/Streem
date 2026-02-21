import { useEffect, useState } from "react"
import InputRangeSlider from "../InputRangeSlider/InputRangeSlider"
import RollingSpan from "../RollingSpan/RollingSpan"
import RollingTitleSpan from "../RollingTitleSpan/RollingTitleSpan"
import { nothingQueued, setQueue, setShuffledQueue, updateAudioId, updateCurrentIndex, updateLoopType, updateShuffleType } from "../../redux/audioSlice"
import { getPrimaryColour } from "../../utilities/theme"
import { HeartIcon as HeartIconSolid, SpeakerWaveIcon, SpeakerXMarkIcon } from "@heroicons/react/24/solid"
import PlayPauseButton from "./PlayPauseButton"
import { NextTrackButton, PreviousTrackButton } from "./TrackButtons"
import QueueButton from "./QueueButton"
import { useAppDispatch, useAppSelector } from "../../redux/hooks"
import LoopButton from "./LoopButton"
import LoopTypes from "../../interfaces/utility/LoopTypes"
import QueueSheet from "./QueueSheet"
import ScreenWidth from "../../interfaces/utility/ScreenWidth"
import ShuffleButton from "./ShuffleButton"
import ShuffleType from "../../interfaces/utility/ShuffleType"
import { shuffleArray } from "../../utilities/shuffle"
import axios from "axios"
import Song from "../../interfaces/utility/Song"
import { HeartIcon } from "@heroicons/react/24/outline"
import { showAppNotification } from "../../utilities/notification"
import LyricsButton from "./LyricsButton"
import LyricsCard from "./LyricsCard"
import { LyricSegment } from "../../interfaces/utility/LyricSegment"

function AudioPlayer() {
    const queue = useAppSelector((state) => state.audio.queue)
    const currIndex = useAppSelector((state) => state.audio.currentIndex)
    const loopType = useAppSelector((state) => state.audio.loopType)
    const shuffleType = useAppSelector((state) => state.audio.shuffleType)
    const primCol = useAppSelector((state) => state.theme.primaryRGB)
    const song = useAppSelector((state) => state.audio.currentSong)
    const user = useAppSelector((state) => state.user.user)

    const [isSongLiked, setIsSongLiked] = useState(false)

    const [hasStreamed, setHasStreamed] = useState(false)
    const [isPlaying, setIsPlaying] = useState(false)
    const [shouldAutoplay, setShouldAutoplay] = useState(false)
    const [isSeeking, setIsSeeking] = useState(false)
    const [currPos, setCurrPos] = useState(0)
    const [currVol, setCurrVol] = useState(1)
    const [currTime, setCurrTime] = useState(0)
    const [formattedCurrTime, setFormattedCurrTime] = useState("")
    const [tmpSeekerVal, setTmpSeekerVal] = useState(0)
    const [audioDuration, setAudioDuration] = useState(0)
    const [formattedAudioDuration, setFormattedAudioDuration] = useState("")
    const [lastArrowLeftPressTime, setLastArrowLeftPressTime] = useState(0)
    const [lastArrowRightPressTime, setLastArrowRightPressTime] = useState(0)
    const [audioButtonsDisabled, setAudioButtonsDisabled] = useState(true)

    const [queueVisibile, setQueueVisibile] = useState(false)
    const [isLyricsVisible, setIsLyricsVisibile] = useState(false)

    const [lyricsData, setLyricsData] = useState<LyricSegment[]>([])

    const [screenWidth, setScreenWidth] = useState(ScreenWidth.small)

    const dispatch = useAppDispatch()

    const setLoopType = (loopType: LoopTypes) => {
        dispatch(updateLoopType({ loopType: loopType }))
    }

    const setShuffleType = (shuffleType: ShuffleType) => {
        dispatch(updateShuffleType({ shuffleType: shuffleType }))
    }

    const setMetadata = () => {
        let artistString = ""

        // put artists as a string from array
        if (song.artists.length == 1) {
            artistString = song.artists[0].name
        } else {
            song.artists.forEach((artist, index) => {
                if (index == song.artists.length - 1) {
                    artistString += `${artist.name}`
                } else {
                    artistString += `${artist.name}, `
                }
            })
        }


        /* set metadata to get controls + info from outside of website e.g. lock screen, notification bar */
        // set metadata
        navigator.mediaSession.metadata = new MediaMetadata({
            title: song.title,
            artist: artistString,
            album: song.title,
            artwork: [
                {
                    src: `http://localhost:3000/image/${song.audioId}`,
                    type: "image/png"
                }
            ],
        })

        // external contols
        navigator.mediaSession.setActionHandler("previoustrack", () => {
            prevTrack()
        });
        navigator.mediaSession.setActionHandler("nexttrack", nextTrackBtnFunc);
        navigator.mediaSession.setActionHandler("play", () => {
            setIsPlaying(true)
        });
        navigator.mediaSession.setActionHandler("pause", () => {
            setIsPlaying(false)
        });

        // set title of document to song name if something is playing
        if (song.title != "Nothing Queued") {
            document.title = song.title + " • " + artistString
        }
    }

    // set audio duration and update audioId
    useEffect(() => {
        const audio: HTMLAudioElement | null = document.querySelector("audio")
        if (audio) {
            const duration: number = audio.duration

            if (!isNaN(duration)) {
                setAudioDuration(duration)
            } else {
                setAudioDuration(0)
            }
        }

        if (song.audioId) {
            // set audioId and get primary colour
            dispatch(updateAudioId({ audioId: song.audioId }))
            getPrimaryColour(`http://localhost:3000/image/${song.audioId}`)
        }
    }, [dispatch, song?.audioId])

    // get the status of if a song is liked or not
    useEffect(() => {
        const getLikedStatus = async () => {
            // get if song is liked
            const response = await axios.post("http://localhost:3000/user/isSongLiked", {
                audioId: song.audioId,
                userId: user.uid
            })

            setIsSongLiked(response.data.isLiked)
        }

        if (song.audioId != "nothing_queued") {
            getLikedStatus()
        }
    }, [song.audioId, user.uid])

    // get lyrics
    useEffect(() => {
        const getLyrics = async () => {
            const response = await axios.get(`http://localhost:3000/lyrics/${song?.audioId}`)
            setLyricsData(response.data)
        }

        if (song.audioId != "nothing_queued") {
            getLyrics()
        }
    }, [song.audioId])

    // format audio duration
    useEffect(() => {
        const minutes: string = Math.floor(audioDuration / 60).toString();
        let seconds: string = Math.floor(audioDuration % 60).toString();


        if (seconds.length == 1) {
            seconds = "0" + seconds
        }

        setFormattedAudioDuration(`${minutes}:${seconds}`)
    }, [audioDuration])

    // format current time
    useEffect(() => {
        const minutes: string = Math.floor(currTime / 60).toString();
        let seconds: string = Math.floor(currTime % 60).toString();

        if (seconds.length == 1) {
            seconds = "0" + seconds
        }

        setFormattedCurrTime(`${minutes}:${seconds}`)
    }, [currTime])

    // play or pause useEffect
    useEffect(() => {
        const audio: HTMLAudioElement | null = document.querySelector("audio")

        // play or pause
        if (isPlaying && audio) {
            audio.play()
            setMetadata() // set metadata again just in case title has changed etc..
        } else if (!isPlaying && audio) {
            audio.pause()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isPlaying])

    // updates playing bool
    const playOrPause = (): void => {
        setIsPlaying(!isPlaying)
    }

    // updates position of seeker based on audio.currentTime OR updates audio.currentTime based on position of seeker
    const updateSeeker = (newPos?: number | undefined): void => {
        const audio: HTMLAudioElement | null = document.querySelector("audio")

        // set new playback point from user input
        if (newPos && audio) {
            const newSeekerVal: number = (newPos / 100) * audio.duration
            audio.currentTime = newSeekerVal
        } else if (audio) { // update seeker based on current playback point from audio element
            if (!isNaN(audio.duration)) {
                const newSeekerVal: number = (audio.currentTime / audio.duration) * 100
                setCurrPos(newSeekerVal)
                setCurrTime(audio.currentTime)

                setAudioDuration(audio.duration)
            } else { // set 0 values if duration is a NaN
                const newSeekerVal: number = 0
                setCurrPos(newSeekerVal)
                setCurrTime(audio.currentTime)

                setAudioDuration(0)
            }

        }
    }

    const updateCurrTimeForLyrics = (newTime: number) => {
        setIsSeeking(true)

        const audio: HTMLAudioElement | null = document.querySelector("audio")

        if (audio) {
            if (!isNaN(audio.duration)) {
                const newSeekerVal: number = (newTime / audio.duration) * 100
                
                setCurrPos(newSeekerVal)
                audio.currentTime = newTime

                setAudioDuration(audio.duration)
            } else { // set 0 values if duration is a NaN
                const newSeekerVal: number = 0
                setCurrPos(newSeekerVal)
                audio.currentTime = newTime

                setAudioDuration(0)
            }
        }

        setIsSeeking(false)
    }

    const setVolume = (volume: number): void => {
        const audio: HTMLAudioElement | null = document.querySelector("audio")

        let actualVolume = volume

        // new volume that is passed may be out of valid range so this puts the value to the boundary case
        if (volume < 0) {
            actualVolume = 0
        } else if (volume > 1) {
            actualVolume = 1
        }

        if (audio) {
            audio.volume = actualVolume
        }

        setCurrVol(actualVolume)
    }

    const getSongRecommendations = async () => {
        // get new recommendations if the queue length is 1
        if (queue.length == 1) {
            const response = await axios.post("http://localhost:3000/recommendations/song", {
                audioId: song.audioId
            })

            if (response.data) { // add recommended songs to queue
                const newSongs = [song]

                response.data.forEach((song: Song) => {
                    newSongs.push({
                        audioId: song.id,
                        title: song.name,
                        artists: song.artists
                    })
                })

                dispatch(setQueue({ newQueue: newSongs }))
                dispatch(updateCurrentIndex({ newIndex: currIndex + 1 }))
            } else { // no recommendations so restart song
                const audio: HTMLAudioElement | null = document.querySelector("audio")

                if (audio) {
                    audio.currentTime = 0
                }
            }
        }

    }

    // skip to next track
    const nextTrack = (): void => {
        console.log("NEXT TRACK CALLED")
        setHasStreamed(false) // reset value because of new song

        // restart track if its the only track in the queue or loop track is on...
        if (queue.length == 1 || loopType == LoopTypes.loopTrack) {
            const audio: HTMLAudioElement | null = document.querySelector("audio")

            if (audio) {
                audio.currentTime = 0
            }
        } else {
            // reset playback values
            setTmpSeekerVal(0)
            setCurrPos(0)
            setShouldAutoplay(true)
            setIsPlaying(false)

            // update track index to next track or cycle to start of playlist
            if (currIndex >= queue.length - 1) {
                dispatch(updateCurrentIndex({ newIndex: 0 }))
            } else {
                dispatch(updateCurrentIndex({ newIndex: currIndex + 1 }))
            }
        }
    }

    // skip to previous track
    const prevTrack = (): void => {
        console.log("PREV TRACK CALLED") 
        setHasStreamed(false) // reset value because of new song

        // restart track after at least 5 seconds of playback or if only track in queue or if loop track is on
        if ((5 < currTime) || queue.length == 1 || loopType == LoopTypes.loopTrack) {
            const audio: HTMLAudioElement | null = document.querySelector("audio")

            if (audio) {
                audio.currentTime = 0
            }
        } else {
            // reset playback values
            setTmpSeekerVal(0)
            setCurrPos(0)
            setShouldAutoplay(true)
            setIsPlaying(false)

            // update track index to next track
            dispatch(updateCurrentIndex({ newIndex: currIndex - 1 }))
        }
    }

    const nextTrackBtnFunc = async () => {
        if (loopType == LoopTypes.loopPlaylist || loopType == LoopTypes.loopTrack) {
            nextTrack()
        } else if (loopType == LoopTypes.noLoop) {
            await getSongRecommendations()
            nextTrack()
        }
    }

    const songLike = async () => {
        if (isSongLiked) {
            // unlike song
            const response = await axios.post("http://localhost:3000/interactions/song/unlike", {
                audioId: song.audioId,
                userId: user.uid
            })

            setIsSongLiked(response.data.isLiked)
            showAppNotification(`Removed "${song.title}" From Liked Songs`)
        } else {
            // like song
            const response = await axios.post("http://localhost:3000/interactions/song/like", {
                audioId: song.audioId,
                userId: user.uid
            })

            setIsSongLiked(response.data.isLiked)
            showAppNotification(`Added "${song.title}" To Liked Songs`)
        }
    }

    // start playing audio due to song change
    useEffect(() => {
        setHasStreamed(false) // reset value because of new song

        const audio: HTMLAudioElement | null = document.querySelector("audio")

        setMetadata()

        if (audio) {
            audio.load()
            audio.play()
            setIsPlaying(true)

            console.log("CURRENT SONG: " + song.title)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [song, currIndex])

    // initial config
    useEffect(() => {
        const audio: HTMLAudioElement | null = document.querySelector("audio")

        setMetadata()

        if (song.audioId != "nothing_queued") {
            setAudioButtonsDisabled(false)
        }

        // start autoplaying track
        if (shouldAutoplay && audio) {
            if (audio.src) {
                setIsPlaying(true)
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shouldAutoplay, song?.artists, song?.audioId, song?.title])

    const getScreenWidth = () => {
        const width = window.innerWidth

        // set screenWidth based on breakpoints
        if (width <= ScreenWidth.medium) {
            setScreenWidth(ScreenWidth.small)
        } else if (width > ScreenWidth.medium && width <= ScreenWidth.large) {
            setScreenWidth(ScreenWidth.medium)
        } else {
            setScreenWidth(ScreenWidth.large)
        }
    }

    const changeShuffleType = () => {
        if (shuffleType == ShuffleType.noShuffle) {
            setShuffleType(ShuffleType.shuffle)
        } else {
            setShuffleType(ShuffleType.noShuffle)
        }
    }

    const changeLoopType = () => {
        if (loopType == LoopTypes.noLoop) {
            setLoopType(LoopTypes.loopPlaylist)
        } else if (loopType == LoopTypes.loopPlaylist) {
            setLoopType(LoopTypes.loopTrack)
        } else if (loopType == LoopTypes.loopTrack) {
            setLoopType(LoopTypes.noLoop)
        }
    }

    // keyboard based audio controls
    const setKeyboardControls = () => {
        document.onkeydown = (event) => {
            if (document.activeElement && document.activeElement.nodeName.toLowerCase() !== "input") { // if not in an input field
                const currPressTime = Date.now() // get the current time of the key press

                if (!audioButtonsDisabled) { // if there is something queued activate all keyboard controls...
                    switch (event.code) {
                        case "Space":
                            event.preventDefault() // prevent default action
                            setIsPlaying(!isPlaying) // play or pause
                            break;

                        case "ArrowLeft":
                            event.preventDefault() // prevent default action

                            // look for double press before moving to previous track
                            if (currPressTime - lastArrowLeftPressTime <= 300) {
                                prevTrack()
                            }

                            // update time
                            setLastArrowLeftPressTime(currPressTime)
                            break;

                        case "ArrowRight":
                            event.preventDefault() // prevent default action

                            // look for double press before moving to next track
                            if (currPressTime - lastArrowRightPressTime <= 300) {
                                nextTrackBtnFunc()
                            }

                            // update time
                            setLastArrowRightPressTime(currPressTime)
                            break;

                        // Volume Up
                        case "Equal":
                            event.preventDefault() // prevent default action

                            // look for double press before moving to next track
                            if (currPressTime - lastArrowRightPressTime <= 300) {
                                setVolume(currVol + 0.1)
                            }

                            // update time
                            setLastArrowRightPressTime(currPressTime)
                            break;

                        // Volume Down
                        case "Minus":
                            event.preventDefault() // prevent default action

                            // look for double press before moving to next track
                            if (currPressTime - lastArrowRightPressTime <= 300) {
                                setVolume(currVol - 0.1)
                            }

                            // update time
                            setLastArrowRightPressTime(currPressTime)
                            break;

                        case "KeyS":
                            event.preventDefault() // prevent default action
                            changeShuffleType() // change the shuffle type
                            break;

                        case "KeyL":
                            event.preventDefault() // prevent default action
                            changeLoopType() // change the loop type
                            break;

                        case "KeyQ":
                            event.preventDefault() // prevent default action
                            setQueueVisibile(!queueVisibile) // open queue
                            break;

                        default:
                            break;
                    }
                } else { // ...else activate the non-audio based controls
                    switch (event.code) {
                        // Volume Up
                        case "Equal":
                            event.preventDefault() // prevent default action

                            // look for double press before moving to next track
                            if (currPressTime - lastArrowRightPressTime <= 300) {
                                setVolume(currVol + 0.1)
                            }

                            // update time
                            setLastArrowRightPressTime(currPressTime)
                            break;

                        // Volume Down
                        case "Minus":
                            event.preventDefault() // prevent default action

                            // look for double press before moving to next track
                            if (currPressTime - lastArrowRightPressTime <= 300) {
                                setVolume(currVol - 0.1)
                            }

                            // update time
                            setLastArrowRightPressTime(currPressTime)
                            break;

                        case "KeyS":
                            event.preventDefault() // prevent default action
                            changeShuffleType() // change the shuffle type
                            break;

                        case "KeyL":
                            event.preventDefault() // prevent default action
                            changeLoopType() // change the loop type
                            break;

                        case "KeyQ":
                            event.preventDefault() // prevent default action
                            setQueueVisibile(!queueVisibile) // open queue
                            break;

                        default:
                            break;
                    }
                }
            }
        }
    }

    // initialisation
    useEffect(() => {
        getScreenWidth()
        setKeyboardControls()

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isPlaying, lastArrowLeftPressTime, lastArrowRightPressTime, shuffleType, loopType, queueVisibile])

    window.onresize = () => {
        getScreenWidth()
    }

    // change queue based on shuffle
    useEffect(() => {
        // shuffle enabled if there are songs in the queue
        if (shuffleType == ShuffleType.shuffle && song != nothingQueued) {
            const copiedQueue: unknown[] = []

            // copy all the songs after the currently playing one into the array
            queue.map((song, index) => {
                if (index > currIndex) {
                    copiedQueue.push(song)
                }
            })

            // shuffle them
            const newShuffle = shuffleArray(copiedQueue)

            // add the currently playing song to the front of the queue
            copiedQueue.unshift(queue[currIndex])

            dispatch(setShuffledQueue({ newQueue: newShuffle }))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shuffleType])

    // send stream data to server
    const sendStream = async () => {
        const data = {
            audioId: song.audioId,
            userId: user.uid
        }

        // send post request to server
        await axios.post(
            'http://localhost:3000/interactions/stream',
            data
        )
    }
    // send user data when a user streams a song
    useEffect(() => {
        if (hasStreamed == true) {
            // TODO update stream data
            sendStream()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hasStreamed])

    return (
        <>
            <div className="relative bottom-0">
                {/* VISIBLE AUDIO ELEMENT */}
                <div className=" h-16 bg-slate-950 p-2 rounded-md flex align-middle justify-between">

                    <div className=" flex flex-row items-center">
                        {/* SONG CREDITS */}
                        <div className="pr-4">
                            <img src={`http://localhost:3000/image/${song?.audioId}`} className="w-12 h-12 rounded-sm"></img>
                        </div>
                        <div className="grid text-left pr-2">
                            <RollingTitleSpan title={song.title} />
                            <RollingSpan artists={song.artists} />
                        </div>
                        {/* HEART ICONS */}
                        {
                            song.audioId != "nothing_queued" ?
                                <div className="pl-2" role="button" onClick={songLike}>
                                    {isSongLiked ?
                                        <HeartIconSolid className="h-6 w-6 text-[#646cff]" /> :
                                        <HeartIcon className="h-6 w-6 text-[#646cff]" />
                                    }
                                </div>
                                :
                                null
                        }
                    </div>
                    {/* CONTROLS FOR LARGE SCREENS*/}
                    {
                        screenWidth == ScreenWidth.large ? <div className="flex items-center justify-center">
                            {/* PREVIOUS TRACK */}
                            <PreviousTrackButton onClick={prevTrack} primCol={primCol} screenWidth={screenWidth} disabled={audioButtonsDisabled} />

                            {/* PLAY/PAUSE BUTTON */}
                            <PlayPauseButton onClick={playOrPause} primCol={primCol} isPlaying={isPlaying} screenWidth={screenWidth} disabled={audioButtonsDisabled} />

                            {/* NEXT TRACK */}
                            <NextTrackButton onClick={nextTrackBtnFunc} primCol={primCol} screenWidth={screenWidth} disabled={audioButtonsDisabled} />

                            {/* SEEKER */}
                            <div className="flex">
                                <span className="p-2 pt-3">{formattedCurrTime}</span>

                                <InputRangeSlider
                                    min={0} max={100}
                                    value={isSeeking ? tmpSeekerVal : currPos}
                                    id="seeker"
                                    onInput={(e) => {
                                        setTmpSeekerVal(e.currentTarget.valueAsNumber)
                                    }}
                                    onMouseDown={() => {
                                        setIsSeeking(true)
                                    }}
                                    onMouseUp={() => {
                                        setIsSeeking(false)
                                        updateSeeker(tmpSeekerVal)
                                    }}
                                    onTouchStart={() => {
                                        setIsSeeking(true)
                                    }}
                                    onTouchEnd={() => {
                                        setIsSeeking(false)
                                        updateSeeker(tmpSeekerVal)
                                    }}
                                    width={{
                                        width: "15rem",
                                    }}
                                ></InputRangeSlider>
                                <span className="p-2 pt-3">{formattedAudioDuration}</span>
                            </div>
                            <LyricsButton screenWidth={screenWidth} onClick={async () => {
                                setIsLyricsVisibile(!isLyricsVisible)
                            }}
                                primCol={primCol} />
                            <LoopButton screenWidth={screenWidth} onClick={changeLoopType}
                                primCol={primCol}
                                loopType={loopType}
                            />
                            <ShuffleButton screenWidth={screenWidth} primCol={primCol} shuffleType={shuffleType} onClick={changeShuffleType} />
                            {/* VOLUME SLIDER */}
                            <div className="flex">
                                <div className="flex items-center justify-center ml-2 mt-1">
                                    <span>{currVol == 0 ? <SpeakerXMarkIcon className="w-4 h-4" /> : null}</span>
                                    <span>{currVol > 0 ? <SpeakerWaveIcon className="w-4 h-4" /> : null}</span>
                                </div>

                                <InputRangeSlider
                                    min={0} max={1}
                                    step={0.01}
                                    value={currVol}
                                    id="vol_slider"
                                    onInput={(e) => {
                                        setVolume(e.currentTarget.valueAsNumber)
                                    }}
                                    width={{
                                        width: "7.5rem",
                                    }}
                                ></InputRangeSlider>
                            </div>

                            <QueueButton screenWidth={screenWidth} onClick={() => {
                                // TODO add queueing
                                setQueueVisibile(!queueVisibile)
                            }} primCol={primCol} />
                        </div> : null
                    }

                    {/* CONTROLS FOR MEDIUM SCREENS*/}
                    {
                        screenWidth == ScreenWidth.medium ? <div className="flex items-center justify-center">
                            <div className="flex flex-col items-center justify-center mr-2">
                                <div className="flex items-center justify-center">
                                    {/* PREVIOUS TRACK */}
                                    <PreviousTrackButton onClick={prevTrack} primCol={primCol} screenWidth={screenWidth} disabled={audioButtonsDisabled} />

                                    {/* PLAY/PAUSE BUTTON */}
                                    <PlayPauseButton onClick={playOrPause} primCol={primCol} isPlaying={isPlaying} screenWidth={screenWidth} disabled={audioButtonsDisabled} />

                                    {/* NEXT TRACK */}
                                    <NextTrackButton onClick={nextTrackBtnFunc} primCol={primCol} screenWidth={screenWidth} disabled={audioButtonsDisabled} />
                                </div>

                                {/* SEEKER */}
                                <div className="flex items-center justify-center">
                                    <span className="px-2">{formattedCurrTime}</span>

                                    <InputRangeSlider
                                        min={0} max={100}
                                        value={isSeeking ? tmpSeekerVal : currPos}
                                        id="seeker"
                                        onInput={(e) => {
                                            setTmpSeekerVal(e.currentTarget.valueAsNumber)
                                        }}
                                        onMouseDown={() => {
                                            setIsSeeking(true)
                                        }}
                                        onMouseUp={() => {
                                            setIsSeeking(false)
                                            updateSeeker(tmpSeekerVal)
                                        }}
                                        onTouchStart={() => {
                                            setIsSeeking(true)
                                        }}
                                        onTouchEnd={() => {
                                            setIsSeeking(false)
                                            updateSeeker(tmpSeekerVal)
                                        }}
                                        width={{
                                            width: "10rem",
                                        }}
                                    ></InputRangeSlider>
                                    <span className="px-2">{formattedAudioDuration}</span>
                                </div>
                            </div>
                            <LoopButton onClick={changeLoopType}
                                primCol={primCol}
                                loopType={loopType}
                                screenWidth={screenWidth}
                            />
                            <ShuffleButton screenWidth={screenWidth} primCol={primCol} shuffleType={shuffleType} onClick={changeShuffleType} />
                            {/* VOLUME SLIDER */}
                            <div className="flex items-center justify-center">
                                <div className="flex items-center justify-center ml-2 mt-1">
                                    <span>{currVol == 0 ? <SpeakerXMarkIcon className="w-3 h-3" /> : null}</span>
                                    <span>{currVol > 0 ? <SpeakerWaveIcon className="w-3 h-3" /> : null}</span>
                                </div>

                                <InputRangeSlider
                                    min={0} max={1}
                                    step={0.01}
                                    value={currVol}
                                    id="vol_slider"
                                    onInput={(e) => {
                                        setVolume(e.currentTarget.valueAsNumber)
                                    }}
                                    width={{
                                        width: "5.5rem",
                                    }}
                                ></InputRangeSlider>
                            </div>

                            <QueueButton onClick={() => {
                                // TODO add queueing
                                setQueueVisibile(!queueVisibile)
                            }} primCol={primCol} screenWidth={screenWidth} />
                        </div> : null
                    }

                    {/* CONTROLS FOR SMALL SCREENS*/}
                    {
                        screenWidth == ScreenWidth.small ? <div className="flex items-center justify-center">
                            <div className="flex flex-col items-center justify-center mr-2">
                                <div className="flex items-center justify-center">
                                    {/* PREVIOUS TRACK */}
                                    <PreviousTrackButton onClick={prevTrack} primCol={primCol} screenWidth={screenWidth} disabled={audioButtonsDisabled} />

                                    {/* PLAY/PAUSE BUTTON */}
                                    <PlayPauseButton onClick={playOrPause} primCol={primCol} isPlaying={isPlaying} screenWidth={screenWidth} disabled={audioButtonsDisabled} />

                                    {/* NEXT TRACK */}
                                    <NextTrackButton onClick={nextTrackBtnFunc} primCol={primCol} screenWidth={screenWidth} disabled={audioButtonsDisabled} />
                                </div>
                            </div>
                            <LoopButton onClick={changeLoopType}
                                primCol={primCol}
                                loopType={loopType}
                                screenWidth={screenWidth}
                            />
                            <ShuffleButton screenWidth={screenWidth} primCol={primCol} shuffleType={shuffleType} onClick={changeShuffleType} />

                            <QueueButton onClick={() => {
                                // TODO add queueing
                                setQueueVisibile(!queueVisibile)
                            }} primCol={primCol} screenWidth={screenWidth} />
                        </div> : null
                    }
                </div>
                {/* HIDDEN AUDIO ELEMENT */}
                <audio
                    src={`http://localhost:3000/music/${song?.audioId}`}
                    controls={false}
                    loop={loopType == LoopTypes.loopTrack ? true : false}
                    onTimeUpdate={(event) => {
                        // audio element only updates seeker if user is not updating playback position
                        if (!isSeeking) {
                            updateSeeker()
                        }

                        // log a stream after 30 seconds of playback
                        if (event.currentTarget.currentTime >= 30 && hasStreamed == false) {
                            setHasStreamed(true)
                        }
                    }}
                    // continue to next track if looping or playing through playlist
                    onEnded={nextTrackBtnFunc}

                    onPause={() => {
                        setIsPlaying(false)
                    }}
                    onPlay={() => {
                        setIsPlaying(true)
                    }}

                ></audio>
                {/* QUEUE SHEET  */}
                <QueueSheet isVisible={queueVisibile} setIsVisible={setQueueVisibile} />

            </div>
            <LyricsCard
                primCol={primCol}
                isVisible={isLyricsVisible}
                setIsVisible={setIsLyricsVisibile}
                lyricsData={lyricsData}
                currAudioTime={currTime}
                updateCurrAudioTime={updateCurrTimeForLyrics} />
        </>
    )
}

export default AudioPlayer