//Libs
import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useLayoutEffect } from 'react';
//Routes
import AuthRoutes from './AuthRoutes';
import ProtectedRoutes from './ProtectedRoutes';
import RoleFilter from './RoleFilter';
//Pages
import AddCargo from '../../pages/AddCargo';
import AddCar from '../../pages/AddCar';
import AddRoute from '../../pages/AddRoute';
import EditCar from '../../pages/EditCar';
import EditCargo from '../../pages/EditCargo';
import CargoPage from '../../pages/CargoPage';
import RoutePage from '../../pages/RoutePage';
import Home from '../../pages/Home';
import Search from '../../pages/Search';
import AllNews from '../../pages/AllNews';
import ArticleFull from '../../pages/ArticleFull';
import Login from '../../pages/Login';
import Registration from '../../pages/Registration';
import ResetPassword from '../../pages/ResetPassword';
import ResetPassword2 from '../../pages/ResetPassword2';
import Forum from '../../pages/Forum';
import PersonalAccount from '../../pages/account/PersonalAccount';
import Document from '../../pages/account/Document';
import ForumTopicChat from '../../pages/ForumTopicChat';
import EditRoute from '../../pages/EditRoute';
import ViewAccount from '../../pages/account/ViewAccount';
import InformationAboutPay from '../../pages/InformationAboutPay';
import Contacts from '../../pages/Contacts';
import NotFound from '../../pages/NotFound';
//Components
import Layout from '../../shared/Main/Layout';
import ForumTopics from '../../processes/Forum/ForumTopics';

export default function AppRouter() {
	const Wrapper = ({ children }) => {
		const { pathname } = useLocation();
		useLayoutEffect(() => document.documentElement.scrollTo(0, 0), [pathname]);
		return children;
	};
	return (
		<Wrapper>
			<Routes>
				<Route path="/" element={<Layout />}>
					{/* Роуты доступные всем пользователям */}
					<Route index element={<Home />} />
					<Route path="search" element={<Search />} />
					<Route path="cargo/:id" element={<CargoPage />} />
					<Route path="route/:id" element={<RoutePage />} />
					<Route path="news" element={<AllNews />} />
					<Route path="news/:slug" element={<ArticleFull />} />
					<Route path="forum" element={<Forum />}>
						<Route index element={<ForumTopics />} />
						<Route path="my-topics" element={<ForumTopics />} />
					</Route>
					<Route path="forum/topic/:id" element={<ForumTopicChat />} />
					<Route path="information-pay" element={<InformationAboutPay />} />
					<Route path="contacts" element={<Contacts />} />
					{/* Роуты доступные не зареганным пользователям */}
					<Route element={<AuthRoutes />}>
						<Route path="login" element={<Login />} />
						<Route path="registration" element={<Registration />} />
						<Route path="reset-password" element={<ResetPassword />} />
						<Route path="reset-password-2" element={<ResetPassword2 />} />
					</Route>
					{/* Роуты доступные только зареганным пользователям */}
					<Route element={<ProtectedRoutes />}>
						<Route element={<RoleFilter />}>
							<Route path="cargo/add" element={<AddCargo />} />
							<Route path="cargo/edit/:id" element={<EditCargo />} />
							<Route path="car/add" element={<AddCar />} />
							<Route path="car/edit/:id" element={<EditCar />} />
							<Route path="route/add" element={<AddRoute />} />
							<Route path="route/edit" element={<EditRoute />}>
								<Route path=":id" element={<EditRoute />} />
							</Route>
							<Route path="deal/:docID" element={<Document />} />
							<Route path="deal/:id/documents/:docID" element={<Document />} />
						</Route>
						<Route path="account/*" element={<PersonalAccount />} />
						<Route path="profile" element={<ViewAccount />}>
							<Route path=":id" element={<ViewAccount />} />
						</Route>
					</Route>
					<Route path="*" element={<NotFound />} />
				</Route>
			</Routes>
		</Wrapper>
	);
}
