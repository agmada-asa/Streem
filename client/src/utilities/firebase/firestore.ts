import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore";
import { app } from "./firebase";
import { User } from "firebase/auth";
import { CreatorDetails } from "../../interfaces/utility/Playlist";

// update a user's details
export const updateUserDetails = async (user: User) => {
    const db = getFirestore(app)
    const userRef = doc(db, "users", user.uid)

    await setDoc(userRef, {
        displayName: user.displayName,
        photoURL: user.photoURL
    }, { merge: true })
}

// get a user's public details
export const getUserDetails = async (userId: string) => {
    const db = getFirestore(app)
    const userRef = doc(db, "users", userId)

    const docSnap = await getDoc(userRef)

    if (docSnap.exists()) {
        const data = docSnap.data()

        const creatorDetails: CreatorDetails = { displayName: data.displayName, photoURL: data.photoURL }

        return creatorDetails
    } else {
        return null
    }
}