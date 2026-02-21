import { XMarkIcon } from "@heroicons/react/24/solid";
import { AddToPlaylistDialogProps } from "../../interfaces/props/AddToPlaylistDialog";
import axios from "axios";
import { useState, useEffect } from "react";
import AddToPlaylistCard from "./AddToPlaylistCard";
import PlaylistType from "../../interfaces/utility/Playlist";
import { showAppNotification } from "../../utilities/notification";
import { useAppSelector } from "../../redux/hooks";

const AddToPlaylistDialog = ({ closeDialog, song }: AddToPlaylistDialogProps) => {
    const [playlists, setPlaylists] = useState([])
    const user = useAppSelector((state) => state.user.user)

    const likedSongsImgUrl = "https://firebasestorage.googleapis.com/v0/b/streem-dev-0001.appspot.com/o/public%2Fliked%20songs.png?alt=media&token=8834531f-567a-4f07-adf5-498aa436b03f"

    // get user playlsits
    const getPlaylists = async () => {
        const response = await axios.get(`http://localhost:3000/user/playlists/${user.uid}`)
        setPlaylists(response.data)
    }

    // add song to playlist
    const addSongToPlaylist = async (playlistId: string, playlistName: string) => {
        if (song) {
            // update playlist on database
            const response = await axios.put(
                'http://localhost:3000/update/playlist/addSong',
                {
                    playlistId: playlistId,
                    songId: song.id
                }
            )

            // update playlist on client side
            const newSong = response.data

            if (newSong) {
                showAppNotification(`Added "${song.name}" To "${playlistName}" 💿`)
            } else {
                // show error notification
                showAppNotification(`Error Adding "${song.name}" To Playlist 💿`)
            }
        }
    }

    useEffect(() => {
        getPlaylists()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])


    return (
        <div className="fixed w-full h-full flex left-0 top-0 z-50 bg-slate-50 bg-opacity-25 justify-center items-center" style={{
            flexFlow: "column nowrap"
        }}>
            <div className="fixed z-20 bg-slate-950 rounded-md p-10 w-2/5">
                <div className="flex flex-row justify-between pb-4">
                    <h2 className=" font-bold text-4xl">Choose A Playlist</h2>
                    <button className={`mx-2 p-0 px-2 rounded-full`} onClick={closeDialog}>
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>

                {/* SHOW EXISTING USER PLAYLISTS */}
                <div className="overflow-y-auto px-4 pb-4 h-full">
                    {/* LIKED SONGS */}
                    <AddToPlaylistCard
                        playlistId={"likedSongs"}
                        index={0} title={"Liked Songs"}
                        imageUrl={likedSongsImgUrl}
                        addToPlaylist={async () => {
                            if (song) {
                                // like song
                                await axios.post("http://localhost:3000/interactions/song/like", {
                                    audioId: song.id,
                                    userId: user.uid
                                })

                                // show success notification
                                showAppNotification(`Added "${song.name}" To Liked Songs`)
                            }
                        }} />

                    {/* OTHER PLAYLISTS */}
                    {
                        playlists.map((playlist: PlaylistType, index) => {
                            if (playlist.creatorId == user.uid || playlist.collaboratorIds?.includes(user.uid)) { // only show the playlists the user has created or is a collaborator
                                return (
                                    <AddToPlaylistCard
                                        playlistId={playlist.playlistId}
                                        index={index} title={playlist.title}
                                        imageUrl={playlist.imageUrl}
                                        addToPlaylist={async () => {
                                            await addSongToPlaylist(playlist.playlistId, playlist.title)
                                        }} />
                                )
                            }
                        })
                    }
                </div>
            </div>
        </div>
    )
}
export default AddToPlaylistDialog