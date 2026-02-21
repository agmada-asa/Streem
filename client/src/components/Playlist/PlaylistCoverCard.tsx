import { useNavigate } from "react-router-dom"
import { PlaylistCardProps } from "../../interfaces/props/PlaylistCard"
import { useState } from "react"

const PlaylistCoverCard = ({ playlistId, index, title, imageUrl, widthStyle }: PlaylistCardProps) => {
    const navigate = useNavigate()
    const [shouldShowOverlay, setShouldShowOverlay] = useState(false)

    return (
        <div className=" p-2" key={`${playlistId}-@${index}`} id={`${playlistId}-@${index}`}>
            <div role="button"
                className="relative "
                onMouseOver={() => {
                    setShouldShowOverlay(true)
                }} onMouseLeave={() => {
                    setShouldShowOverlay(false)
                }}

                onClick={() => {
                    // navigate to current playlist page
                    navigate(`/playlist/${playlistId}`)
                }}>

                {/* PLAYLIST TITLE */}
                {shouldShowOverlay ?
                    <div className="w-full aspect-square rounded-lg bg-gray-700/60 absolute z-2 flex items-center justify-center">
                        <div className={`${widthStyle ? widthStyle : "w-full"} text-center`}>
                            <span id={"playlist-title-" + title} className="font-semibold text-3xl">{title}</span>
                        </div>
                    </div>
                    : null}


                {/* PLAYLIST COVER */}
                <div style={{
                    backgroundImage: `url(${imageUrl})`,
                    backgroundPosition: "center",
                    backgroundSize: "cover"
                }} className=" w-full aspect-square rounded-lg"></div>
            </div>
        </div>
    )
}

export default PlaylistCoverCard