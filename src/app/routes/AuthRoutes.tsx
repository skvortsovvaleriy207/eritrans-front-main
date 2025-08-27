import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

export default function AuthRoutes() {
  //@ts-ignore
    const isAuthenticated = useSelector((state) => state.currentUser.data.token)
  return !isAuthenticated ? <Outlet/> : <Navigate to="/" />
}
