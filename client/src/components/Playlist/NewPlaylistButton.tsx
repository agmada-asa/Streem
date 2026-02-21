import { PlusIcon } from "@heroicons/react/24/solid";
import { useNavigate } from "react-router-dom";

const NewPlaylistButton = () => {
    const navigate = useNavigate()

    return (
        <button className="flex flex-row items-center justify-center rounded-full" onClick={() => {
            navigate("/new/playlist")
        }}>
            <PlusIcon className="w-6 h-6 mr-2" />
            <p>New Playlist</p>
        </button>
    )
}
export default NewPlaylistButton