import React from "react";
import {Navigate, Outlet, useLocation, useParams} from "react-router-dom";
import { useSelector } from "react-redux";

export default function RoleFilter() {
    //@ts-ignore
    const currentUser = useSelector(state => state.currentUser.data.user)
    const location = useLocation()
    const {id} = useParams()

    if (currentUser.roleId === 2 && (
        location.pathname === '/account/user-cargo' ||
        location.pathname === '/cargo/add' ||
        location.pathname === `cargo/edit/${id}`
    )) {
        return <Outlet/>
    } else if (
        currentUser.roleId === 3 && (
            location.pathname === '/account/user-routes' ||
            location.pathname === '/account/user-cars' ||
            location.pathname === '/route/add' ||
            location.pathname === `/route/edit/${id}`
        )) {
        return <Outlet/>
    } else if (currentUser.roleId === 1 || currentUser.roleId === 4) {
        return <Outlet/>
    } else {
        return <Navigate to='/'/>
    }
}
