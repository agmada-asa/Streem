import { XMarkIcon } from "@heroicons/react/24/solid"
import { QueueSheetProps } from "../../interfaces/props/AudioPlayer"
import QueueSongCard from "../SongCards/QueueSongCard"
import { useAppDispatch, useAppSelector } from "../../redux/hooks"
import { useEffect, useState } from "react"
import { updateIndexOfSongInQueue } from "../../redux/audioSlice"
import ShuffleType from "../../interfaces/utility/ShuffleType"

const QueueSheet = ({ isVisible, setIsVisible }: QueueSheetProps) => {
    const queue = useAppSelector((state) => state.audio.queue)
    const shuffledQueue = useAppSelector((state) => state.audio.shuffledQueue)
    const shuffleType = useAppSelector((state) => state.audio.shuffleType)
    const currIndex = useAppSelector((state) => state.audio.currentIndex)
    const currSong = useAppSelector((state) => state.audio.currentSong)

    const dispatch = useAppDispatch()
    let oldIndex = 0
    let newIndex = 0

    const [copiedQueue, setCopiedQueue] = useState(shuffleType == ShuffleType.noShuffle ? queue : shuffledQueue)

    useEffect(() => {
        const newQueue = shuffleType == ShuffleType.noShuffle ? [...queue] : [...shuffledQueue]
        setCopiedQueue(newQueue)
    }, [queue, shuffleType, shuffledQueue])

    return (
        <div className={`z-10 w-2/6 outline-2 outline-slate-800 outline absolute right-4 bottom-4 bg-slate-900 p-4 rounded-md flex flex-col overflow-y-auto ${isVisible ? "" : "hidden"}`} style={{ height: "90vh" }}>
            <div className="mb-4">
                <div className="flex-none">
                    <div className="flex flex-row place-content-between items-center">
                        <h2 className=" text-2xl font-bold">Queue</h2>
                        <button className="mx-2 p-2 rounded-full" onClick={() => {
                            setIsVisible(false)
                        }}>
                            <XMarkIcon className=" w-6 h-6" />
                        </button>
                    </div>
                </div>
                <div>
                    <span className=" text-lg">Currently Playing</span>
                    {/* display currently playing song */}
                    <ul>
                        {
                            currSong ?
                                <QueueSongCard
                                    audioId={currSong.audioId}
                                    title={currSong.title}
                                    artists={currSong.artists}
                                    index={currIndex}
                                    shouldShowRemoveButton={false}
                                    draggable={false} />
                                : null

                        }
                    </ul>
                </div>

                <div>
                    <span className=" text-lg">Next In Queue</span>
                    {/* display songs that are next in queue */}
                    <ul
                        onDragStart={(event) => {
                            // set old index from currently being dragged element
                            const target = event.target
                            oldIndex = Number(target.closest('li').id)
                        }}

                        onDrag={(event) => {
                            // set old index from currently being dragged element
                            const target = event.target
                            oldIndex = Number(target.closest('li').id)
                        }}

                        onDragOver={(event) => {
                            // needed to prevent bugs
                            event.preventDefault()
                        }}

                        onDrop={(event) => {
                            // get new index to update queue
                            const target = event.target
                            newIndex = Number(target.closest('li').id)

                            dispatch(updateIndexOfSongInQueue({ oldIndex: oldIndex, newIndex: newIndex }))
                        }}
                    >
                        {/* display all tracks after the current track */}
                        {
                            copiedQueue.map((song, index) => {
                                if (index > currIndex) {
                                    return (
                                        <QueueSongCard
                                            audioId={song.audioId}
                                            title={song.title}
                                            artists={song.artists}
                                            index={index}
                                            draggable={true}
                                        />
                                    )
                                }
                            })
                        }
                    </ul>
                </div>
            </div>
        </div>
    )
}
export default QueueSheet