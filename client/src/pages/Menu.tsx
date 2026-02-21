import { ArrowRightStartOnRectangleIcon, BookmarkSquareIcon, HomeIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import MenuItem from "../components/MenuItem/MenuItem"
import Page from "../components/Page/Page"
import { useAppSelector } from "../redux/hooks"
import { signOutUser } from "../utilities/firebase/auth"

function Menu() {
    const user = useAppSelector((state) => state.user.user)

    return (
        <Page>
            <div className="grid grid-cols-1">
                <div className="text-left">
                    <div className=" flex flex-row justify-between align-middle">
                        <div className="flex">
                            <img alt="profile image" src={user.photoURL} className=" rounded-full h-12" referrerPolicy="no-referrer"></img>
                            <div className=" pl-4 pb-4 grid grid-cols-1">
                                <p className="font-bold">Profile</p>
                                <p className=" text-gray-400">{user.displayName}</p>
                            </div>
                        </div>
                        <button onClick={signOutUser} className="px-2 h-12 " title="Sign Out">
                            <ArrowRightStartOnRectangleIcon className="h-6 w-6" />
                        </button>
                    </div>

                    <MenuItem title="Home" icon={<HomeIcon className="h-6 mr-2" />} />
                    <MenuItem title="Search" icon={<MagnifyingGlassIcon className="h-6 mr-2" />} />
                    <MenuItem title="Library" icon={<BookmarkSquareIcon className="h-6 mr-2" />} />
                </div>
            </div>
        </Page>
    )
}

export default Menu