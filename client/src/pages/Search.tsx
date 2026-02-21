import { useEffect, useState } from "react"
import Page from "../components/Page/Page"
import axios from "axios"
import Artist from "../interfaces/utility/Artist"
import SearchResult from "../interfaces/utility/SearchResult"
import SelectionChip from "../components/SelectionChip/SelectionChip"
import { useNavigate, useParams } from "react-router-dom"
import Title from "../components/Title/Title"
import Song from "../interfaces/utility/Song"
import AddToPlaylistDialog from "../components/Playlist/AddToPlaylistDialog"
import SongCard from "../components/SongCards/SongCard"
import { SongCardType } from "../interfaces/utility/SongCardType"

function Search() {
    const [searchQuery, setSearchQuery] = useState("")
    const [searchResults, setSearchResults] = useState<SearchResult[]>([])
    const [searchType, setSearchType] = useState("")
    const [shouldShowAddSongDialog, setShouldShowAddSongDialog] = useState(false)
    const [currentSongForAddition, setCurrentSongForAddition] = useState<Song>()
    const [shouldShowNoResults, setShouldShowNoResults] = useState(false)

    // get query from search parameters
    const { query, type } = useParams()

    const navigate = useNavigate()

    // auto search from url path if supplied
    useEffect(() => {
        const s = async () => {
            if (query != undefined) {
                setSearchQuery(query)
            }
            if (type != undefined) {
                setSearchType(type)
            }

            const response = await axios.get(`http://localhost:3000/search/${query}/${type || ""}`)

            setSearchResults(response.data)
        }

        if (query != undefined) {
            s()
        }
    }, [query, type])

    // search for results from database
    const search = async () => {
        // remove "/" & "\" which causes errors with routing and replace with escape characters
        const cleanedSearchQ = searchQuery.replace("/", "%2F").replace("\\", "%5C") 

        // make search
        navigate(`/search/${cleanedSearchQ}/${searchType}`)
    }

    // autosearch when searchType changes
    useEffect(() => {
        // remove "/" & "\" which causes errors with routing and replace with escape characters
        const cleanedSearchQ = searchQuery.replace("/", "%2F").replace("\\", "%5C") 

        // make search if query is not null
        if (searchQuery) {
            navigate(`/search/${cleanedSearchQ}/${searchType}`)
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

    // show no results section if there are no results
    useEffect(() => {
        if (query != undefined && searchResults.length == 0) {
            setShouldShowNoResults(true)
        }
    }, [searchResults])

    return (
        <Page title="Search">
            <>
                <div className="mb-4 flex-none">
                    <Title title="Search" />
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
                            <button onClick={search} className=" rounded-l-none ">Search</button>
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

                {/* ADD SONG DIALOG */}
                {shouldShowAddSongDialog ?
                    <AddToPlaylistDialog
                        closeDialog={() => {
                            setShouldShowAddSongDialog(false)
                        }}
                        song={currentSongForAddition}
                    />
                    : null}

                <div className="overflow-y-auto px-4 pb-4 flex-grow" >
                    {
                        searchResults.length > 0 ?
                            (
                                // return a list of SongCards based on search results
                                searchResults.map((result, index) => {
                                    const artists: Artist[] = []

                                    result["artists"].forEach(artist => {
                                        artists.push({ name: artist["name"], id: artist["id"] })
                                    })

                                    return (
                                        <SongCard
                                            type={SongCardType.normal}
                                            audioId={result["id"]}
                                            title={result["name"]}
                                            artists={artists}
                                            index={index}
                                            addSongToPlaylist={() => {
                                                setCurrentSongForAddition(result)
                                                setShouldShowAddSongDialog(true)
                                            }}
                                        />
                                    )
                                })
                            )
                            :
                            (
                                shouldShowNoResults ?
                                    <>
                                        {/* NO RESULTS */}
                                        < div className="p-4 h-72 w-full flex flex-col items-center justify-center">
                                            <h2 className=" text-2xl font-bold">Oops! There Are No Results For That</h2>
                                        </div>
                                    </>
                                    : null
                            )
                    }
                </div>
            </>
        </Page >
    )
}

export default Search