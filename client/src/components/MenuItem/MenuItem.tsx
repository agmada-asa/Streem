import { Link } from "react-router-dom"
import MenuItemProps from "../../interfaces/props/MenuItem"

const MenuItem = ({ title, icon }: MenuItemProps) => {
    return (
        <h2>
            <Link to={"/" + title.toLowerCase()} className="text-2xl font-bold flex flex-row items-center text-blue-400 hover:text-blue-500">
                {icon }
                {title}
            </Link>
        </h2>
    )
}

export default MenuItem