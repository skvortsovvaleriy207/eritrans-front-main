//Libs
import React from 'react';
import { Outlet } from 'react-router-dom'
//Modules
import Header from './Header';
import {Footer} from './Footer';
import useAlert from '../hooks/useAlert';

const Layout = () => {
    //@ts-ignore
    const {alertNode} = useAlert(2500)

    return (
        <div className='root-wrapper'>
            <Header />
            {alertNode}
            <div className='content-wrapper'>
                <Outlet />
            </div>
            <Footer />
        </div>
    );
};

export default Layout;
