//Libs
import axios from 'axios';
//Modules
import apiRoutes from '../../../app/config/apiRoutes';

const getTariffs = async () => {
    try {
        const response = await axios.get(`${process.env.REACT_APP_BASE_URL}${apiRoutes.TARIFFS_GET}`)
        return response?.data?.body
    } catch (error) {
        console.log(error)
    }
}

export {getTariffs}
