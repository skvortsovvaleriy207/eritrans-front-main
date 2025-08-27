//Libs
import {useEffect, useState} from 'react';
import {useDispatch} from 'react-redux';
//Modules
import {setSelectedCity} from '../../../app/store/actions/selectedCity';
import defineCity from '../api/defineCity';

const useSelectedCity = () => {
    const dispatch = useDispatch()
    const [activeCity, setActiveCity] = useState(null)
    const [isDefinedCity, setIsDefinedCity] = useState(false)
    const localStorageUserCity = localStorage.getItem('userCity')

    useEffect(() => {
        if (localStorageUserCity) {
            setActiveCity(localStorageUserCity)
        } else {
            defineCity().then(city => {
                setActiveCity(city)
                setIsDefinedCity(true)
            })
        }
    }, [])

    useEffect(() => {
        if (activeCity) {
            //@ts-ignore
            dispatch(setSelectedCity(activeCity))
        }
    }, [activeCity])

    return {city: activeCity, setCity: setActiveCity, isDefinedCity}
}

export default useSelectedCity
