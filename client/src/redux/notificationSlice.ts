import { createSlice } from "@reduxjs/toolkit"

export const notificationSlice = createSlice({
    name: "notification",
    initialState: {
        content: ""
    },
    reducers: {
        showNotification: (state, action) => {
            // set notification content
            const newContent = action.payload.content
            state.content = newContent
        },

        clearNotification: (state) => {
            state.content = ""
        }
    }
})

export const { showNotification, clearNotification } = notificationSlice.actions

const notificationReducer = notificationSlice.reducer
export default notificationReducer