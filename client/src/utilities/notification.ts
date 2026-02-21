import { clearNotification as clear, showNotification as show } from "../redux/notificationSlice"
import store from "../redux/store"

const dispatch = store.dispatch

export const showAppNotification = (content: string, durationMs?: number) => {
    // show notification
    dispatch(show({ content: content }))

    // clear notification
    setTimeout(() => {
        dispatch(clear())
    }, durationMs || 5000)
}