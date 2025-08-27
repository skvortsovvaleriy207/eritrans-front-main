import apiRoutes from "../../../app/config/apiRoutes"
import { resetCurrentUser } from "../../../app/store/reducers/currentUser"
import axiosPrivate from "../../../shared/axiosPrivate"

export const logout = async (dispatch) => {
    try {
        await axiosPrivate.get(`${process.env.REACT_APP_BASE_URL}${apiRoutes.LOGOUT}`)
        //@ts-ignore
        localStorage.setItem("rememberMe", false)
        //@ts-ignore
        dispatch(resetCurrentUser())
    } catch (error) {
        console.log(error)
    }
}

export const handleRemeberMe = (rememberMe) => {
    localStorage.setItem("rememberMe", rememberMe)
}
