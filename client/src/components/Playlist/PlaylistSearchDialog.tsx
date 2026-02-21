import axios from "axios"
import AddToPlaylistSongCard from "../SongCards/AddToPlaylistSongCard"
import { useEffect, useState } from "react"
import SelectionChip from "../SelectionChip/SelectionChip"
import SearchResult from "../../interfaces/utility/SearchResult"
import { XMarkIcon } from "@heroicons/react/24/solid"
import PlaylistSearchDialogProps from "../../interfaces/props/PlaylistSearchDialog"

const PlaylistSearchDialog = ({ closeDialog, addSongToPlaylist }: PlaylistSearchDialogProps) => {
    const [searchQuery, setSearchQuery] = useState("")
    const [searchResults, setSearchResults] = useState([])
    const [searchType, setSearchType] = useState("")

    // search for results from database
    const search = async () => {
        const query = searchQuery
        const type = searchType

        // make search
        if (query != undefined) {
            setSearchQuery(query)
        }
        if (type != undefined) {
            setSearchType(type)
        }

        const response = await axios.get(`http://localhost:3000/search/${query}/${type || ""}`)

        setSearchResults(response.data)
    }

    // autosearch when searchType changes
    useEffect(() => {
        // make search if query is not null
        if (searchQuery) {
            search()
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchType])

    // update the search type
    const updateSearchType = (type: string) => {
        setSearchType(type)
    }

    // template function for chip on clicks
    const selectionChipOnClick = (title: string) => {
        return () => {
            if (searchType == title) { // deselecting search type
                updateSearchType("")
            } else { // selecting search type
                updateSearchType(title)
            }
        }
    }


    return (
        <div className="fixed z-20 w-3/4 h-3/4 bg-slate-950 top-10 rounded-md">
            {/* SEARCH AREA */}
            <div className=" h-full overflow-y-auto">
                {/* CLOSE BUTTON */}
                <div className="flex flex-row justify-end mx-4 my-2 ">
                    <div role="button" onClick={closeDialog}>
                        <XMarkIcon className=" w-8 h-8" />
                    </div>
                </div>

                <div className="mb-4 flex-none">
                    <div className=" flex flex-col justify-start items-start w-11/12 ml-8 mr-8 mt-4">
                        <div className="flex flex-row justify-center w-11/12">
                            <input id="searchBox" className="pt-2 pb-2 pl-4 pr-4 rounded-l-md w-full" type="text" value={searchQuery} onChange={(e) => {
                                setSearchQuery(e.target.value) // update search query
                            }}
                                onKeyDown={(event) => {
                                    // search if enter key pressed
                                    if (event.key == "Enter") {
                                        search()
                                    }
                                }}
                            ></input>
                            <button onClick={search} className=" rounded-l-none">Search</button>
                        </div>
                        <div className=" flex mt-4">
                            <SelectionChip
                                title="Artist"
                                onClick={selectionChipOnClick("artist")}
                                isSelected={searchType == "artist"}
                            />
                            <SelectionChip
                                title="Album"
                                onClick={selectionChipOnClick("album")}
                                isSelected={searchType == "album"}
                            />
                            <SelectionChip
                                title="Title"
                                onClick={selectionChipOnClick("title")}
                                isSelected={searchType == "title"}
                            />
                        </div>
                    </div>
                </div>
                <div className="px-4 pb-4 " >
                    {
                        // return a list of SongCards based on search results
                        searchResults.map((result: SearchResult, index) => {
                            return (
                                <AddToPlaylistSongCard
                                    audioId={result.id}
                                    title={result.name}
                                    artists={result.artists}
                                    index={index}
                                    addSongToPlaylist={async () => {
                                        await addSongToPlaylist(result)
                                    }} />
                            )
                        })
                    }
                </div>
            </div>
        </div>
    )
}
export default PlaylistSearchDialog