import { PlusIcon } from "@heroicons/react/24/solid"
import { AddToPlaylistCardProps } from "../../interfaces/props/PlaylistCard"


const AddToPlaylistCard = ({ playlistId, index, title, imageUrl, widthStyle, addToPlaylist }: AddToPlaylistCardProps) => {

    return (
        <div className=" p-4 pb-2 pt-2 flex flex-row justify-between items-center" key={`${playlistId}-@${index}`} id={`${playlistId}-@${index}`}>
            <div className="flex items-center justify-center" >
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
                    <span id={"playlist-title-" + title} className="font-semibold text-3xl ">{title}</span>
                </div>
            </div>

            <div role="button" onClick={addToPlaylist} className="hover:text-[#747bff]">
                <PlusIcon className="h-6 w-6"/>
            </div>
        </div>
    )
}
export default AddToPlaylistCard