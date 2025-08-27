import {defineCity, defineCitySuccess, defineCityFailure} from "../reducers/selectedCitySlice"

const setSelectedCity = (city) => {
    return (dispatch) => {
        //@ts-ignore
        dispatch(defineCity())
        dispatch(defineCitySuccess(city))
    }
}

const setSelectedCityFailure = (error) => {
    return (dispatch) => {
        //@ts-ignore
        dispatch(defineCity())
        dispatch(defineCityFailure(error))
    }
}

export {setSelectedCity, setSelectedCityFailure}
