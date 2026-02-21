import { useNavigate } from "react-router-dom"
import { PlaylistCardProps } from "../../interfaces/props/PlaylistCard"


const PlaylistCard = ({ playlistId, index, title, imageUrl, widthStyle }: PlaylistCardProps) => {
    const navigate = useNavigate()

    return (
        <div className=" p-4 pb-2 pt-2" key={`${playlistId}-@${index}`} id={`${playlistId}-@${index}`}>
            <div className="flex items-center justify-center" role="button" onClick={() => {
                if (playlistId == "likedSongs") {
                    // navigate to the liked songs page
                    navigate(`/likedSongs`)
                } else {
                    // navigate to current playlist page
                    navigate(`/playlist/${playlistId}`)
                }
            }}>
                <div className="relative pr-4">
                    {/* PLAYLIST COVER */}
                    <div>
                        <div style={{
                            backgroundImage: `url(${imageUrl})`,
                            backgroundPosition: "center",
                            backgroundSize: "cover"
                        }} className="w-16 h-16 bg-cover rounded-sm"></div>
                    </div>
                </div>
                <div className={`${widthStyle ? widthStyle : "w-full"} text-left`}>
                    <span id={"playlist-title-" + title} className="font-semibold text-3xl hover:text-[#747bff]">{title}</span>
                </div>
            </div>
        </div>
    )
}
export default PlaylistCard