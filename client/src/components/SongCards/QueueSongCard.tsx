import { useState } from "react";
import RollingTitleSpan from "../RollingTitleSpan/RollingTitleSpan";
import SongCardProps from "../../interfaces/props/SongCard";
import RollingSpan from "../RollingSpan/RollingSpan";
import { ChevronUpDownIcon, MinusCircleIcon } from "@heroicons/react/24/solid";
import { useAppDispatch } from "../../redux/hooks";
import { removeSongFromQueue } from "../../redux/audioSlice";
import PlayingIndicator from "./PlayingIndicator";

const QueueSongCard = ({ audioId, title, artists, index, shouldShowRemoveButton, draggable }: SongCardProps) => {
    const [isSelected, setIsSelected] = useState(false)
    const dispatch = useAppDispatch()

    const removeSong = () => {
        dispatch(removeSongFromQueue({ index: index}))
    }

    return (
        <li draggable={draggable != false ? "true" : "false"} className="p-2" id={index.toString()} onDragStart={() => {
            setIsSelected(true)
        }} onDragEnd={() => {
            setIsSelected(false)
        }}>

            <div
                key={`${audioId}-@${index}`}
                id={`${audioId}-@${index}`}
                style={{
                    outline: isSelected ? " white solid 1px" : "none"
                }}
                className=" rounded-md"
            >
                <div className=" flex felx-row justify-between items-center">
                    <div className="flex flex-row items-center" style={{ cursor: isSelected ? "grabbing" : "grab" }}>
                        {draggable ? <ChevronUpDownIcon className="h-4 w-4 mr-2 text-gray-400" /> : <PlayingIndicator className="mx-2"/>}
                        <div className="flex">
                            <div className="grid text-left pr-2">
                                <RollingTitleSpan title={title} widthStyle="w-80" />
                                <RollingSpan artists={artists} widthStyle="max-w-80" />
                            </div>
                        </div>

                    </div>
                    {shouldShowRemoveButton != false ? <div role="button" onClick={removeSong}><MinusCircleIcon className="h-6 w-6 mr-2 text-gray-400 hover:text-red-400" /></div> : null}
                </div>

            </div></li>

    )
}
export default QueueSongCard