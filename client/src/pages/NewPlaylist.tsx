import { useState } from "react"
import Page from "../components/Page/Page"
import TextInputWithLabel from "../components/TextInput/TextInputWithLabel"
import axios from "axios"
import { useAppSelector } from "../redux/hooks"
import { uploadPlaylistCover } from "../utilities/firebase/storage"
import { useNavigate } from "react-router-dom"
import Title from "../components/Title/Title"
import ToggleSwitch from "../components/ToggleSwitch/ToggleSwitch"
import { showAppNotification } from "../utilities/notification"


function NewPlaylist() {
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [image, setImage] = useState("")
    const [file, setFile] = useState<Blob | ArrayBuffer | null>()
    const [isPublic, setIsPublic] = useState(true)
    const [createBtnDisabled, setCreateBtnDisabled] = useState(false)

    const user = useAppSelector((state) => state.user.user)
    const navigate = useNavigate()

    // handle file input
    const handleFileInput = () => {
        const inputs = document.getElementsByTagName("input")

        // get the file from the input tag
        for (let i = 0; i < inputs.length; i++) {
            if (inputs[i].type == "file" && inputs[i] != null) {
                if (inputs[i] != null) {
                    const input = inputs[i]

                    if (input.files) {
                        setFile(input.files[0])

                        // set preview image of uploaded file
                        setImage(URL.createObjectURL(input.files[0]))
                    }
                }
            }
        }
    }

    // create a playlist
    const createPlaylist = async () => {
        // create object with playlist data
        const data = {
            title: title,
            description: description,
            creatorId: user.uid,
            songs: [],
            public: isPublic,
        }

        // send post request to server
        const response = await axios.post(
            'http://localhost:3000/new/playlist',
            data
        )

        // get playlist id
        const docId = response.data.docId

        // upload playlist cover if file has been uploaded
        if (file != null) {
            await uploadPlaylistCover(user.uid, docId, file)
        } else {
            const randNum = Math.floor(Math.random() * 4) // get a random number between 0 and 4

            // fetch a random default playlist cover and upload it
            await fetch(`/defaultPlaylistCovers/dp-${randNum}.png`)
                .then((res) => res.blob())
                .then(async (blob) => {
                    await uploadPlaylistCover(user.uid, docId, blob)
                })
        }

        // take user to newly created playlist
        navigate(`/playlist/${docId}`)
    }

    return (
        <Page title="New Playlist">
            <div className="overflow-y-auto">
                <Title title="New Playlist" />
                <div className="m-4">
                    <TextInputWithLabel
                        value={title}
                        onChange={(event) => {
                            setTitle(event.currentTarget.value)
                        }}
                        label="Playlist Title"
                    />
                    <TextInputWithLabel
                        value={description}
                        onChange={(event) => {
                            setDescription(event.currentTarget.value)
                        }}
                        label="Playlist Description"
                    />

                    <div className="flex flex-col justify-start items-start py-2">
                        <p className="py-2 text-lg font-bold">Playlist Cover Image</p>
                        <div className="flex flex-col items-start justify-start">
                            <input id="fileInput" type="file" accept=".jpg,.png" onChange={handleFileInput}></input>
                            {image ? <div className="w-40 m-4 rounded-md aspect-square " style={{
                                backgroundImage: `url(${image})`,
                                backgroundPosition: "center",
                                backgroundSize: "cover"
                            }}></div> : null}
                        </div>
                    </div>

                    <div className="flex flex-col justify-start items-start py-2">
                        <p className="py-2 text-lg font-bold">Playlist Publicity</p>
                        <div className="flex flex-row items-center justify-start">
                            <ToggleSwitch checked={isPublic} onChange={(event) => {
                                setIsPublic(event.currentTarget.checked)
                            }} />
                            <p className="ml-2">{isPublic ? "Public" : "Private"}</p>
                        </div>
                    </div>

                    <button className="flex flex-row items-center justify-center  my-4 rounded-full" disabled={createBtnDisabled} onClick={async () => {
                        if (title.length > 0 && description.length > 0) {
                            setCreateBtnDisabled(true) // disable button before playlist created to prevent duplicate requests

                            await createPlaylist().then(() => {
                                // show success notification
                                 showAppNotification(`Playlist Created`)
                                setCreateBtnDisabled(false) // enable button once created
                            })
                        } else {
                            // show validation notification
                            showAppNotification(`Title & Description Must Not Be Empty`)
                        }
                    }}>
                        <p>Create Playlist</p>
                    </button>
                </div>
            </div>
        </Page>
    )
}

export default NewPlaylist