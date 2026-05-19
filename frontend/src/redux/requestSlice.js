import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    requests: [],
};

const requestSlice = createSlice({
    name: "requests",
    initialState,
    reducers: {
        setRequests: (state, action) => {
            state.requests = action.payload;
        },

        addRequest: (state, action) => {
            state.requests.unshift(action.payload);
        },

        updateRequest: (state, action) => {
            const index = state.requests.findIndex(
                (request) => request.id === action.payload.id
            );

            if (index !== -1) {
                state.requests[index] = action.payload;
            }
        },

        deleteRequest: (state, action) => {
            state.requests = state.requests.filter(
                (request) => request.id !== action.payload
            );
        },
    },
});

export const { setRequests, addRequest, updateRequest, deleteRequest } =
    requestSlice.actions;

export default requestSlice.reducer;