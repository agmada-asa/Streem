import { app } from "./firebase";
import { deleteObject, getStorage, ref } from "firebase/storage";

// Initialize Cloud Storage and get a reference to the service
const storage = getStorage(app);

export const deletePlaylistImage = async (playlistId: string, userId: string) => {
    // reference to playlist cover image
    const imageRef = ref(storage, `playlists/${userId}/${playlistId}`)

    // delete obkect
    await deleteObject(imageRef)
}