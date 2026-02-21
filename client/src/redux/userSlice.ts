import { createSlice } from "@reduxjs/toolkit"

export const userSlice = createSlice({
    name: "user",
    initialState: {
        user: JSON.parse(localStorage.getItem("userJSON") || "{}")
    },
    reducers: {
        updateUser: (state, action) => {
            // get new values from values passed
            const newUser = action.payload.user
            state.user = newUser
        }
    }
})

export const { updateUser } = userSlice.actions

const userReducer = userSlice.reducer
export default userReducer