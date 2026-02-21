import { createSlice } from "@reduxjs/toolkit"
import LoopTypes from "../interfaces/utility/LoopTypes"
import ShuffleType from "../interfaces/utility/ShuffleType"
import { ReduxSong } from "../interfaces/utility/Song"

export const nothingQueued = {
    audioId: "nothing_queued",
    title: "Nothing Queued",
    artists: [
        { name: "Streem Dev", id: "streem_dev" },
    ]
}

// initial state type
type InitialState = {
    audioId: string,
    queue: ReduxSong[],
    shuffledQueue: ReduxSong[],
    currentIndex: number,
    loopType: LoopTypes,
    shuffleType: ShuffleType,
    currentSong: ReduxSong,
}

// define intial state
const initialState: InitialState = {
    audioId: nothingQueued.audioId,
    queue: [],
    shuffledQueue: [],
    currentIndex: 0,
    loopType: LoopTypes.loopPlaylist,
    shuffleType: ShuffleType.noShuffle,
    currentSong: nothingQueued,
}

export const audioSlice = createSlice({
    name: "audio",
    initialState: initialState,
    reducers: {
        updateAudioId: (state, action) => {
            // get new values from values passed
            const newId = action.payload.audioId
            state.audioId = newId
        },

        updateCurrentIndex: (state, action) => {
            const newIndex = action.payload.newIndex
            const currIndex = state.currentIndex
            const currQueue = state.shuffleType == ShuffleType.noShuffle ? [...state.queue] : [...state.shuffledQueue]
            const loopType = state.loopType

            const indexDifference = Math.abs(newIndex - currIndex)

            // playlist looping controls
            if (newIndex > currIndex && loopType == LoopTypes.loopPlaylist) { // next track(s)
                for (let i = 0; i < indexDifference; i++) {
                    const currSong = currQueue[currIndex]

                    // add current song to end of array and delete from start of array
                    currQueue.push(currSong)
                    currQueue.splice(currIndex, 1)
                }
            } else if (newIndex < currIndex && loopType == LoopTypes.loopPlaylist) { // previous track(s)
                for (let i = 0; i < indexDifference; i++) {
                    const prevSong = currQueue[currQueue.length - 1]

                    // add previous song to start of array and delete it from end of array
                    currQueue.unshift(prevSong)
                    currQueue.splice(currQueue.length - 1, 1)
                }
            } else if (loopType == LoopTypes.noLoop && currQueue.length > 1 && state.shuffleType == ShuffleType.noShuffle) {
                currQueue.splice(0, 1) // delete the last song due to no looping
            } else {
                // other cases where there is no playlist looping
                state.currentIndex = newIndex
            }

            // delete the nothing queued track
            currQueue.forEach((track, index) => {
                if (track.audioId == "nothing_queued") {
                    currQueue.splice(index, 1)
                }
            })

            if (loopType == LoopTypes.loopTrack) {
                state.currentSong = currQueue[newIndex]
            } else {
                state.currentSong = currQueue[0]
            }



            // update the queue
            state.shuffleType == ShuffleType.noShuffle ? state.queue = currQueue : state.shuffledQueue = currQueue
        },

        updateIndexOfSongInQueue: (state, action) => {
            // old index of song that will be moved
            const oldIndex = action.payload.oldIndex
            // index it will be moved to
            const newIndex = action.payload.newIndex

            const currQueue = state.shuffleType == ShuffleType.noShuffle ? [...state.queue] : [...state.shuffledQueue]
            // get song requested to be moved
            const currSong = currQueue[oldIndex]

            currQueue.splice(oldIndex, 1) // remove song from old index
            currQueue.splice(newIndex, 0, currSong) // insert at new index

            // update the queue
            state.shuffleType == ShuffleType.noShuffle ? state.queue = currQueue : state.shuffledQueue = currQueue
        },

        removeSongFromQueue: (state, action) => {
            // get index of song being removed
            const index = action.payload.index

            const currQueue = state.shuffleType == ShuffleType.noShuffle ? [...state.queue] : [...state.shuffledQueue]
            currQueue.splice(index, 1) // remove song from queue

            // update the queue
            state.shuffleType == ShuffleType.noShuffle ? state.queue = currQueue : state.shuffledQueue = currQueue
        },

        addSongToQueue: (state, action) => {
            // get song
            const song = action.payload.song
            const newSongIndex = action.payload.newIndex

            const currQueue = state.shuffleType == ShuffleType.noShuffle ? [...state.queue] : [...state.shuffledQueue]

            if (newSongIndex) {
                currQueue.splice(newSongIndex, 0, song) // insert song at desired index
            } else {
                currQueue.push(song) // add song
            }


            // update the queue
            state.shuffleType == ShuffleType.noShuffle ? state.queue = currQueue : state.shuffledQueue = currQueue

            // add the new song to the regular queue if it is not already there
            if (!state.queue.includes(song)) {
                // delete the nothing queued track
                currQueue.forEach((track, index) => {
                    if (track.audioId == "nothing_queued") {
                        currQueue.splice(index, 1)
                    }
                })

                const copiedQueue = [...state.queue]
                if (newSongIndex) {
                    copiedQueue.splice(newSongIndex, 0, song) // insert song at desired index
                } else {
                    copiedQueue.push(song) // add song
                }

                state.queue = copiedQueue
            }
        },

        updateLoopType: (state, action) => {
            const newLoopType = action.payload.loopType
            state.loopType = newLoopType
        },

        updateShuffleType: (state, action) => {
            const newShuffleType = action.payload.shuffleType
            state.shuffleType = newShuffleType
        },

        setQueue: (state, action) => {
            const newQueue = action.payload.newQueue
            state.queue = newQueue

            // set the current song to the first in the queue
            state.currentSong = newQueue[0]
        },

        setShuffledQueue: (state, action) => {
            const newQueue = action.payload.newQueue
            state.shuffledQueue = newQueue

            // set the current song to the first in the queue
            state.currentSong = newQueue[0]
        },
    }
})

export const {
    updateAudioId,
    updateCurrentIndex,
    updateIndexOfSongInQueue,
    removeSongFromQueue,
    addSongToQueue,
    updateLoopType,
    updateShuffleType,
    setQueue,
    setShuffledQueue
} = audioSlice.actions

const audioReducer = audioSlice.reducer
export default audioReducer