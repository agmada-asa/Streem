import { useAppSelector } from "../../redux/hooks"

const NotificationCard = () => {
    // get content from redux
    const content = useAppSelector((state) => state.notification.content)

    if (content) { // show notification if there is content
        return (
            <div className="absolute bottom-20 m-auto left-0 right-0 z-50 w-max">
                <div className="flex flex-row bg-slate-100 rounded-md m-2 p-2">
                    <p className=" text-gray-800">{content}</p>
                </div>
            </div>
        )
    } else { // return nothing
        return(<></>)
    }
}
export default NotificationCard