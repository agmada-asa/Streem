import { createSlice } from "@reduxjs/toolkit"

export const themeSlice = createSlice({
    name: "theme",
    initialState: {
        primaryRGB: [0, 0, 0]
    },
    reducers: {
        updatePrimary: (state, action) => {
            // get new values from values passed
            const newPrimary = action.payload.rgbArray
            state.primaryRGB = newPrimary // update state
        }
    }
})

export const { updatePrimary } = themeSlice.actions

const themeReducer = themeSlice.reducer
export default themeReducer