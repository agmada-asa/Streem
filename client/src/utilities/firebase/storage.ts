import axios from "axios";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import { updateUserDetails } from "./firestore";
import { User } from "firebase/auth";

export const uploadPlaylistCover = async (userId: string, docId: string, file: Blob | Uint8Array | ArrayBuffer) => {
  const storage = getStorage();
  const storageRef = ref(storage, `playlists/${userId}/${docId}`); // storage reference to upload image to

  // 'file' comes from the Blob or File API
  await uploadBytes(storageRef, file)

  // get download url of newly uplaoded cover
  await getDownloadURL(storageRef).then(async (url) => {
    // update playlist with cover image url
    const response = await axios.put(
      'http://localhost:3000/update/playlist',
      {
        playlistId: docId,
        newData: {
          imageUrl: url
        }
      }
    )

    return response
  })
}

export const uploadProfilePhoto = async (userId: string, file: Blob | Uint8Array | ArrayBuffer, user: User): Promise<User> => {
  const storage = getStorage();
  const storageRef = ref(storage, `profileImages/${userId}`); // storage reference to upload image to

  let newUser: User = { ...user }

  // 'file' comes from the Blob or File API
  await uploadBytes(storageRef, file)

  // get download url of newly uplaoded cover
  await getDownloadURL(storageRef).then(async (url) => {
    // update photoURL
    newUser = { ...user, photoURL: url}

    // set update user details on db
    await updateUserDetails(newUser)
  })

  return newUser
}