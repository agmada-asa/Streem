import { getAuth, signInWithPopup, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider, getAdditionalUserInfo, signOut } from "firebase/auth";
import { app } from "./firebase";
import store from "../../redux/store";
import { updateUser } from "../../redux/userSlice";
import { updateUserDetails } from "./firestore";
import { showAppNotification } from "../notification";
import axios from "axios";
import { uploadProfilePhoto } from "./storage";

// initialize app
app

const auth = getAuth();

// sign in with google
export const signInWithGoogle = () => {
    const provider = new GoogleAuthProvider()

    signInWithPopup(auth, provider)
        .then(async (result) => {
            // The signed-in user info.
            const user = result.user;

            // set user details locally and on database
            localStorage.setItem("userJSON", JSON.stringify(user.toJSON()))
            store.dispatch(updateUser({ user: user }))
            await updateUserDetails(user)

            // show logged in notification
            showAppNotification(`Logged In As ${user.displayName}`)
        }).catch((error) => {
            // show error notification
            showAppNotification(`Error Logging In`)

            console.error(error)
        });
}

// sign in with facebook
export const signInWithFacebook = () => {
    const provider = new FacebookAuthProvider()

    signInWithPopup(auth, provider)
        .then(async (result) => {
            // The signed-in user info.
            const user = result.user

            // get additional info including profile image data
            const extraInfo = getAdditionalUserInfo(result);

            if (extraInfo && extraInfo.profile && extraInfo.profile.picture) {
                // create a new user object
                const newUser = { ...user, photoURL: extraInfo.profile.picture.data.url }

                // set user details locally and on database
                localStorage.setItem("userJSON", JSON.stringify(newUser))
                store.dispatch(updateUser({ user: newUser }))
                await updateUserDetails(newUser)

                // show logged in notification
                showAppNotification(`Logged In As ${newUser.displayName}`)
            } else {
                throw "Error Logging In"
            }

        }).catch((error) => {
            // show error notification
            showAppNotification(`Error Logging In`)

            console.error(error)
        });
}

// sign in with microsoft
export const signInWithMicrosoft = () => {
    const provider = new OAuthProvider('microsoft.com')

    // sign in with microsoft popup
    signInWithPopup(auth, provider)
        .then(async (result) => {
            // The signed-in user info.
            const user = result.user;

            // Get the OAuth access token
            const credential = OAuthProvider.credentialFromResult(result);

            if (credential) { // log in if credential is not null
                const accessToken = credential.accessToken; // get the access token to get the photoURL

                const response = await axios.get("https://graph.microsoft.com/v1.0/me/photo/$value", {
                    headers: {
                        "Authorization": `Bearer ${accessToken}`
                    },
                    responseType: "blob"
                })

                // get the blob result
                const photoValue = response.data

                // uplaod the image to firebase
                const newUser = await uploadProfilePhoto(user.uid, photoValue, user)

                // update user profile locally
                localStorage.setItem("userJSON", JSON.stringify(newUser))
                store.dispatch(updateUser({ user: newUser }))

                // show logged in notification
                showAppNotification(`Logged In As ${newUser.displayName}`)
            } else {
                throw "Error Logging In"
            }
        }).catch(() => {
            // show error notification
            showAppNotification(`Error Logging In`)
        });
}

// sign out user
export const signOutUser = () => {
    signOut(auth).then(() => {
        // show sign out success notification
        showAppNotification(`Signed Out Successfully`)

        // remove userJSON object from local stores
        localStorage.removeItem("userJSON")
        store.dispatch(updateUser({ user: {} }))
    }).catch(() => {
          // show sign out error notification
        showAppNotification(`Error Signing Out`)
      });
}