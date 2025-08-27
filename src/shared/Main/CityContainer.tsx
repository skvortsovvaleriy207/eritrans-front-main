//Libs
import React, { useEffect, useState } from "react";
//Modules
import CustomSelect from "../CustomSelect";
import { getCities } from "./api/cities";
import SearchDropdown from "../SearchDropdown";
import CityPopup from "./CityPopup";
import useSelectedCity from "./hooks/useSelectedCity";
import Loader from "./Loader";

const CityContainer = () => {
  const [isShowCities, setIsShowCities] = useState(false);
  const [cities, setCities] = useState([]);
  const { city, setCity, isDefinedCity } = useSelectedCity();

  useEffect(() => {
    getCities().then((res) => {
      if (res.status === 200) {
        setCities(res.body);
      }
    }).catch((err) => console.log(err));
  }, []);

  const changeCity = (title) => {
    const localStorageUserCity = localStorage.getItem("userCity");

    if (title !== localStorageUserCity) {
      localStorage.setItem("userCity", title);
      setCity(title);
    } else {
      setCity(localStorageUserCity);
    }

    setIsShowCities(false);
  };

  return (
    <div className="city-container right-alignment select order-1 order-lg-2 ms-lg-5">
      <CustomSelect
        //@ts-ignore
        btnClass="color-2 text-uppercase"
        modificator="city"
        isShow={isShowCities}
        checkedOptions={[city]}
        options={cities}
        callback={({ title }) => changeCity(title)}
        child={SearchDropdown}
        placeholder="Введите свой город"
        align="right"
        initialCount="100"
      />
      <CityPopup
        city={city}
        isDefinedCity={isDefinedCity}
        setIsShowCities={setIsShowCities}
      />
    </div>
  );
};

export default CityContainer;
