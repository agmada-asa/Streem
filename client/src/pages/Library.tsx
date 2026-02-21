import axios from "axios"
import { useEffect, useState } from "react"
import NewPlaylistButton from "../components/Playlist/NewPlaylistButton"
import Page from "../components/Page/Page"
import { useAppSelector } from "../redux/hooks"
import PlaylistCard from "../components/Playlist/PlaylistCard"
import PlaylistType from "../interfaces/utility/Playlist"
import Title from "../components/Title/Title"

function Library() {
    const [playlists, setPlaylists] = useState([])
    const user = useAppSelector((state) => state.user.user)

    const likedSongsImgUrl = "https://firebasestorage.googleapis.com/v0/b/streem-dev-0001.appspot.com/o/public%2Fliked%20songs.png?alt=media&token=8834531f-567a-4f07-adf5-498aa436b03f"

    // get user playlsits
    const getPlaylists = async () => {
        const response = await axios.get(`http://localhost:3000/user/playlists/${user.uid}`)
        setPlaylists(response.data)
    }

    useEffect(() => {
        getPlaylists()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <Page title="Library">
            <>
                <div className="flex-none">
                    <Title title="Library" />
                    <div className="flex flex-row justify-end ">
                        <NewPlaylistButton />
                    </div>
                </div>

                {/* SHOW EXISTING USER PLAYLISTS */}
                <div className="overflow-y-auto px-4 pb-4 h-full">
                    {/* LIKED SONGS */}
                    <div>
                        <PlaylistCard playlistId={"likedSongs"} index={0} title={"Liked Songs"} imageUrl={likedSongsImgUrl} />
                    </div>

                    {
                        playlists.map((playlist: PlaylistType, index) => {
                            return (
                                <PlaylistCard playlistId={playlist.playlistId} index={index} title={playlist.title} imageUrl={playlist.imageUrl} />
                            )
                        })
                    }
                </div>
            </>
        </Page>
    )
}
export default Library