import { configureStore } from '@reduxjs/toolkit'
import authReducer from "../../authSlicer"

export default configureStore({
  reducer: {
    auth: authReducer
  },
})