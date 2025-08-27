//Libs
import React, { useEffect } from "react";
import { useSelector } from "react-redux";
//Modules
import axiosPrivate from "../axiosPrivate";
import useRefreshToken from "./useRefreshToken";

const useAxiosPrivate = () => {
  const refreshToken = useRefreshToken();
  //@ts-ignore
  const currentUserToken = useSelector((state) => state.currentUser.data.token);

  useEffect(() => {

    const requestInterceptor = axiosPrivate.interceptors.request.use((request) => {
        if(!request.headers["Authorization"]){
            request.headers["Authorization"] = `Bearer ${currentUserToken}`
        }
        return request
    }, (error) => {
        return Promise.reject(error)
    })

    const responseInterceptor = axiosPrivate.interceptors.response.use(
      (response) => response,
      async (error) => {
        const prevRequest = error?.config
        if(error.response.status === 403 && !prevRequest.isSent){
            console.log("interceptor is working")
            prevRequest.isSent = true
            const newAccessToken = await refreshToken()
            prevRequest.headers["Authorization"] = `Bearer ${newAccessToken}`
            return axiosPrivate(prevRequest)
        }
        return Promise.reject(error)
      }
    );

    return () => {
        axiosPrivate.interceptors.request.eject(requestInterceptor)
        axiosPrivate.interceptors.response.eject(responseInterceptor)
    }

  }, [currentUserToken, refreshToken]);

  return axiosPrivate;
};

export default useAxiosPrivate;
