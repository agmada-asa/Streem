import { useState } from "react"
import Page from "../components/Page/Page"
import TextInputWithLabel from "../components/TextInput/TextInputWithLabel"
import axios from "axios"
import { useAppSelector } from "../redux/hooks"
import { uploadPlaylistCover } from "../utilities/firebase/storage"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import Title from "../components/Title/Title"
import ToggleSwitch from "../components/ToggleSwitch/ToggleSwitch"
import PlaylistType, { CollaboratorDetails } from "../interfaces/utility/Playlist"
import { showAppNotification } from "../utilities/notification"
import CollaboratorCard from "../components/Playlist/CollaboratorCard"

function EditPlaylist() {
    const location = useLocation()
    const params = useParams()

    const playlist: PlaylistType = location.state.playlist
    const playlistId = params.playlistId

    const [title, setTitle] = useState(playlist.title)
    const [description, setDescription] = useState(playlist.description)
    const [image, setImage] = useState(playlist.imageUrl)
    const [file, setFile] = useState<Blob | ArrayBuffer | null>()
    const [isPublic, setIsPublic] = useState(playlist.public)
    const [saveBtnDisabled, setSaveBtnDisabled] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [userResults, setUserResults] = useState<CollaboratorDetails[]>([])
    const [collaborators, setColloborators] = useState<CollaboratorDetails[] | undefined>(playlist.collaborators)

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

    // edit a playlist
    const editPlaylist = async () => {
        // create a list of the collaborator ids from the current collaborators
        const collaboratorIds: string[] = []
        collaborators?.forEach(collab => collaboratorIds.push(collab.id))

        // create object with new playlist data
        const data = {
            newData: {
                title: title,
                description: description,
                public: isPublic,
                collaborators: collaborators,
                collaboratorIds: collaboratorIds
            },
            playlistId: playlistId
        }

        if (collaborators) { // if there are collaborators add the playlist to their libraries
            collaborators.forEach(async (collaborator) => {
                await axios.post('http://localhost:3000/addPlaylistToCollaboratorLibrary', {
                    playlistId: playlistId,
                    colloboratorId: collaborator.id
                })
            })
        }

        // send put request to server
        const response = await axios.put(
            'http://localhost:3000/update/playlist',
            data
        )

        // get playlist id
        const docId = response.data.docId

        // upload playlist cover if file has been uploaded
        if (file != null) {
            await uploadPlaylistCover(user.uid, docId, file)
        }

        // take user to newly updated playlist
        navigate(`/playlist/${docId}`)
    }

    const searchUsers = async () => {
        const data = {
            displayName: searchQuery
        }

        // send post request to server to get the user that has been searched for
        const response = await axios.post(
            'http://localhost:3000/searchUsers',
            data
        )

        // update the search results
        setUserResults(response.data)
    }

    const addColloborator = (collaborator: CollaboratorDetails) => {
        const newCollabs = []

        // find out if the collaborator we want to add is already a collaborator
        const isNotInArray = collaborators?.filter(collab => collab.id = collaborator.id).length == 0

        // if they are not add them
        if (isNotInArray) {
            newCollabs.push(collaborator)
        } else { // or show a notifcation
            showAppNotification(`${collaborator.displayName} is already a collaborator`)
        }

        // add all the previous collaborators
        collaborators?.forEach(collaborator => newCollabs.push(collaborator))

        // update the UI
        setColloborators(newCollabs)
    }

    const removeColloborator = async (collaborator: CollaboratorDetails) => {
        const newCollabs: CollaboratorDetails[] | undefined = []

        if (collaborators) {
            // add every collaborator except the one we will delete
            collaborators.forEach(collab => {
                if (collab.id != collaborator.id) {
                    newCollabs.push(collab)
                }
            })

            // update the colloborators on UI
            setColloborators(newCollabs)

            // remove the playlist from the collaborators library
            await axios.put(`http://localhost:3000/remove/playlist`, {
                playlistId: playlistId,
                userId: collaborator.id
            })
        }
    }

    return (
        <Page title="Edit Playlist">
            <div className="overflow-y-auto">
                <Title title="Edit Playlist" />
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

                    <div className="flex flex-col justify-start items-start py-2">
                        <p className="py-2 text-lg font-bold">Current Collaborators</p>
                        {
                            collaborators && collaborators.length > 0 ? collaborators.map(collab => {
                                return (
                                    <CollaboratorCard
                                        displayName={collab.displayName}
                                        photoURL={collab.photoURL}
                                        shouldShowAddBtn={false}
                                        onRemoveBtnClick={() => {
                                            removeColloborator({ id: collab.id, displayName: collab.displayName, photoURL: collab.photoURL })
                                        }}
                                    />
                                )
                            }) : <p>No current collaborators</p>
                        }

                        <p className="py-2 text-lg font-bold">Add Colloborator</p>
                        <div className=" flex flex-col justify-start items-start m-8 w-4/5">
                            <div className="flex flex-row justify-center w-full">
                                <input id="searchBox" className="pt-2 pb-2 pl-4 pr-4 rounded-l-md w-full" placeholder="Search for user..." type="text" value={searchQuery} onChange={(e) => {
                                    setSearchQuery(e.target.value) // update search query
                                }}
                                    onKeyDown={(event) => {
                                        // search if enter key pressed
                                        if (event.key == "Enter") {
                                            searchUsers()
                                        }
                                    }}
                                ></input>
                                <button onClick={searchUsers} className=" rounded-l-none ">Search</button>
                            </div>

                            <div className="m-4 my-8">
                                {
                                    userResults ? userResults.map(user => {
                                        if (user.id != playlist.creatorId) {
                                            return (
                                                <CollaboratorCard
                                                    displayName={user.displayName}
                                                    photoURL={user.photoURL}
                                                    shouldShowAddBtn={true}
                                                    onAddBtnClick={() => {
                                                        addColloborator({ id: user.id, displayName: user.displayName, photoURL: user.photoURL })
                                                    }}
                                                />
                                            )
                                        }
                                    }) : null
                                }
                            </div>
                        </div>
                    </div>

                    <button className="flex flex-row items-center justify-center rounded-full" disabled={saveBtnDisabled} onClick={async () => {
                        if (title.length > 0 && description.length > 0) {
                            setSaveBtnDisabled(true) // disable button before playlist updated to prevent duplicate requests

                            await editPlaylist().then(() => {
                                // show success notification
                                showAppNotification(`Playlist Edited`)
                                setSaveBtnDisabled(false) // enable button once updated
                            })
                        } else {
                            // show validation notification
                            showAppNotification(`Title & Description Must Not Be Empty`)
                        }
                    }}>
                        <p>Save Playlist</p>
                    </button>
                </div>
            </div>
        </Page>
    )
}

export default EditPlaylist