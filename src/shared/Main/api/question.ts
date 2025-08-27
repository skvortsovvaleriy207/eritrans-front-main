//Libs
import axios from "axios";
//Modules
import apiRoutes from "../../../app/config/apiRoutes";

export const askQuestion = async (payloads) => {
    try {
        const response = await axios.post(`${process.env.REACT_APP_BASE_URL}${apiRoutes.QUESTION_ASK}`, payloads)
        return response
    } catch (error) {
        console.log(error)
        throw error
    }
}
