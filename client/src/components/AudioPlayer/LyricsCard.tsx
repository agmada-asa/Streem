import { useEffect, useState } from "react"
import { LyricsCardProps } from "../../interfaces/props/LyricsCard"
import { ArrowsUpDownIcon, XMarkIcon } from "@heroicons/react/24/outline"

const LyricsCard = ({ primCol, isVisible, setIsVisible, lyricsData, currAudioTime, updateCurrAudioTime }: LyricsCardProps) => {
    const [shouldAutoScroll, setShouldAutoScroll] = useState(true)

    const updateScroll = () => {
        if (shouldAutoScroll) {
            const currLyric = document.getElementById("focussed")
            currLyric?.scrollIntoView({
                behavior: "smooth",
                block: "center"
            })
        }
    }

    useEffect(() => {
        const lyricsCard = document.getElementById("lyricscard")
        lyricsCard?.addEventListener('scroll', () => {
            setShouldAutoScroll(false)
        })
    }, [])



    return (
        <div>
            <div
                id="lyricscard"
                style={{
                    outline: `rgb(${primCol[0]}, ${primCol[1]}, ${primCol[2]}) solid 2px`,
                    visibility: isVisible ? "visible" : "hidden",
                }}
                className="absolute m-4 right-4 bottom-24 w-2/5 h-4/5 rounded-md bg-slate-900 text-gray-500  text-left font-bold text-2xl"
            >
                <div className="flex-none m-4 mx-8">
                    <div className="flex flex-row place-content-between items-centre">
                        <h2 className=" text-2xl font-bold text-white">Lyrics</h2>
                        <div>
                            <button className={`mx-2 ${shouldAutoScroll ? "bg-green-500" : "bg-gray-500"} ${shouldAutoScroll ? "hover:bg-green-600" : "hover:bg-gray-600"} p-2 rounded-full  `} onClick={() => {
                                setShouldAutoScroll(!shouldAutoScroll)
                            }}>
                                <ArrowsUpDownIcon className="text-white w-6 h-6" />
                            </button>
                            <button className="mx-2 p-2 rounded-full" onClick={() => {
                                setIsVisible(false)
                            }}>
                                <XMarkIcon className="text-white w-6 h-6" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="px-16 overflow-y-scroll h-4/5">
                    {
                        lyricsData ? lyricsData.map(segment => {
                            const isCurrSegment = segment.startTime <= currAudioTime && segment.endTime >= currAudioTime

                            if (isCurrSegment) {
                                updateScroll()
                            }

                            return (
                                <div role="button" onClick={() => {
                                    updateCurrAudioTime(segment.startTime)
                                }}>
                                    <p key={segment.index} id={isCurrSegment ? "focussed" : ""} className="my-4" style={{
                                        color: isCurrSegment ? "white" : ""
                                    }}>{segment.content}</p>
                                </div>
                            )
                        }) : null
                    }
                </div>
            </div>
        </div>
    )
}
export default LyricsCard