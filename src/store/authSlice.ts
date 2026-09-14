import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  accessToken: string | null;
  role: "CUSTOMER" | "ADMIN" | null;
  status: "idle" | "checking" | "ready";
}

const initialState: AuthState = {
  accessToken: null,
  role: null,
  status: "idle",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    credentialsReceived(state, action: PayloadAction<{ accessToken: string; role: "CUSTOMER" | "ADMIN" }>) {
      state.accessToken = action.payload.accessToken;
      state.role = action.payload.role;
      state.status = "ready";
    },
    loggedOut(state) {
      state.accessToken = null;
      state.role = null;
      state.status = "ready";
    },
    bootstrapChecking(state) {
      state.status = "checking";
    },
    bootstrapFinished(state) {
      if (state.status === "checking") state.status = "ready";
    },
  },
});

export const { credentialsReceived, loggedOut, bootstrapChecking, bootstrapFinished } = authSlice.actions;
export default authSlice.reducer;
