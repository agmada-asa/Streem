import { MinusIcon, PlusIcon } from "@heroicons/react/24/solid";
import { CollaboratorCardProps } from "../../interfaces/props/CollaboratorCard";

const CollaboratorCard = ({ photoURL, displayName, shouldShowAddBtn, onAddBtnClick, onRemoveBtnClick }: CollaboratorCardProps) => {
    return (
        <div>
            <div className=" flex items-center my-4">
                <img alt="profile image" src={photoURL} className=" rounded-full h-10" referrerPolicy="no-referrer"></img>
                <div className=" ml-4 grid grid-cols-1">
                    <p className=" text-gray-400">{displayName}</p>
                </div>
                {
                    shouldShowAddBtn ? <button className=" ml-8 flex flex-row items-center p-2 rounded-full " onClick={onAddBtnClick}>
                        <PlusIcon className=" h-4" />
                    </button> : <button className=" ml-8 flex flex-row items-center bg-red-500 p-2 rounded-full hover:bg-red-600" onClick={onRemoveBtnClick}>
                        <MinusIcon className=" h-4" />
                    </button>
                }
            </div>
        </div>
    )
}
export default CollaboratorCard