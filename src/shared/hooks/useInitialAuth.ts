//Libs
import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
//Modules
import useRefreshToken from "./useRefreshToken";
import { logout } from "../../processes/Account/api/auth";

const useInitialAuth = () => {
  const [isLoading, setIsLoading] = useState(true);
  const refresh = useRefreshToken();
  const dispatch = useDispatch()
  const rememberMe = JSON.parse(localStorage.getItem("rememberMe"))

  useEffect(() => {
    const getToken = async () => {
      if(rememberMe === false){
        setIsLoading(false)
        return logout(dispatch)
      }

      try {
        await refresh();
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };

    getToken();
  }, []);

  return isLoading;
};

export default useInitialAuth;
