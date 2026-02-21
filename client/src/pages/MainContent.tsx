import { Routes, Route } from "react-router-dom"
import EditPlaylist from "./EditPlaylist"
import Home from "./Home"
import Library from "./Library"
import LikedSongs from "./LikedSongs"
import NewPlaylist from "./NewPlaylist"
import Playlist from "./Playlist"
import Search from "./Search"
import Track from "./Track"

const MainContent = () => {
    return (
      <Routes>
        <Route index path='/' element={<Home />} />
        <Route index path='home' element={<Home />} />
        <Route path='/track/:audioId' element={<Track />} />
        <Route path="/search/:query?/:type?" element={<Search />} />
        <Route path="/library" element={<Library />} />
        <Route path="/likedSongs" element={<LikedSongs />} />
        <Route path="/playlist/:playlistId" element={<Playlist />} />
        <Route path="/new/playlist" element={<NewPlaylist />} />
        <Route path="/edit/playlist/:playlistId" element={<EditPlaylist />} />
      </Routes>
    )
}
  
export default MainContent