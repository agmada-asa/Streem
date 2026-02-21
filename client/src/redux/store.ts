import { configureStore } from "@reduxjs/toolkit"
import themeReducer from "./themeSlice"
import audioReducer from "./audioSlice"
import userReducer from "./userSlice"
import notificationReducer from "./notificationSlice"

const store = configureStore({
    reducer: {
        theme: themeReducer,
        audio: audioReducer,
        user: userReducer,
        notification: notificationReducer
    }
})

export default store

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch