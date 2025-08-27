import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Tab, Tabs } from 'react-bootstrap';
import Select from 'react-select';
//Modules
import ResponseCard from '../../processes/Deals/ResponseCard';
import Pagination from '../../shared/Pagination';
import usePagination from '../../shared/hooks/usePagination';
import {
	completeResponse,
	getCompletedCargoResponses,
	getCompletedRouteResponses,
	getInProcessCargoResponsesExecutor,
	getInProcessCargoResponsesOwner,
	getInProcessRouteResponsesExecutor,
	getInProcessRouteResponsesOwner,
	rejectResponse,
	acceptResponse,
	getIncomingsCargoResponses,
	getIncomingsRouteResponses,
	getOutgoingsCargoResponses,
	getOutgoingsRouteResponses,
} from '../../processes/Deals/api/response';
import useAxiosPrivate from '../../shared/hooks/useAxiosPrivate';
import Loader from '../../shared/Main/Loader';

const initialPageLimit = 6;

const memberRoles = [
	{ label: 'Входящие', value: 'owner' },
	{ label: 'Исходящие', value: 'executor' },
];

const dealTypes = [
	{ label: 'Грузы', value: 'cargo' },
	{ label: 'Маршруты', value: 'route' },
];

const dealStages = [
	{ value: 'offer', label: 'Предложения' },
	{ value: 'open', label: 'На согласовании' },
	{ value: 'active', label: 'В работе' },
	{ value: 'done', label: 'Ожидающие закрытия' },
	{ value: 'archive', label: 'Архив' },
];

interface IObject {
    value: string,
    label: string
}

//@ts-ignore
const getEnumObject = <T extends IObject>(collection: T[], value): T => {
    return collection.filter((obj:T) => obj.value === value)[0]
}

export default function Deals() {
	const { id, slug } = useParams();
	console.log({ id, slug });

	const [search, setSearch] = useSearchParams();
	console.log(search.get('stage'));

	const [selectedType, setSelectedType] = useState(memberRoles[0]);

	const [tab, setTab] = useState(search.get('stage') || 'active');
	console.log({ tab });
	const axiosPrivate = useAxiosPrivate();
	const DealsPag = usePagination(initialPageLimit);
	//@ts-ignore
	const currentUser = useSelector((state) => state.currentUser.data.user);
	const [subTabs, setSubTabs] = useState('cargo');
	const [idDelete, setIdDelete] = useState(null);
	const [idComplete, setIdComplete] = useState(null);
	const [paginationItemsAmount, setPaginationItemsAmount] = useState(0);
	const [couterCompleted, setCouterCompleted] = useState({
		totalRoute: null,
		totalCargo: null,
	});

	useEffect(() => {
		currentUser?.roleId === 2 && setSubTabs('cargo');
		currentUser?.roleId === 3 && setSubTabs('route');
		currentUser?.roleId === 4 && setSubTabs('cargo');
	}, [currentUser?.roleId]);

	const [forMeRoutesInProcess, setForMeRoutesInProcess] = useState({
		isLoading: false,
		data: [],
		meta: {},
	});
	const [forMeCargosInProcess, setForMeCargosInProcess] = useState({
		isLoading: false,
		data: [],
		meta: {},
	});

	const [forMeRoutesComplete, setForMeRoutesComplete] = useState({
		isLoading: false,
		data: [],
		meta: {},
	});

	const [forMeCargosComplete, setForMeCargosComplete] = useState({
		isLoading: false,
		data: [],
		meta: {},
	});

	useEffect(() => {
		if (currentUser?.roleId !== 2 && selectedType.value === 'owner') {
			getInProcessRouteResponsesOwner(
				axiosPrivate,
				currentUser?.id,
				DealsPag.currentPage,
				DealsPag.pageLimit,
			).then((res) =>
				setForMeRoutesInProcess({
					isLoading: true,
					data: res?.body?.data,
					meta: res?.body?.meta,
				}),
			);
		} else if (currentUser?.roleId !== 2 && selectedType.value === 'executor') {
			getInProcessRouteResponsesExecutor(
				axiosPrivate,
				currentUser?.id,
				DealsPag.currentPage,
				DealsPag.pageLimit,
			).then((res) =>
				setForMeRoutesInProcess({
					isLoading: true,
					data: res?.body?.data,
					meta: res?.body?.meta,
				}),
			);
		}
	}, [DealsPag.pageLimit, selectedType.value, currentUser?.roleId]);

	useEffect(() => {
		if (currentUser?.roleId !== 3 && selectedType.value === 'owner') {
			getInProcessCargoResponsesOwner(
				axiosPrivate,
				currentUser?.id,
				DealsPag.currentPage,
				DealsPag.pageLimit,
			).then((res) =>
				setForMeCargosInProcess({
					isLoading: true,
					data: res?.body?.data,
					meta: res?.body?.meta,
				}),
			);
		} else if (currentUser?.roleId !== 3 && selectedType.value === 'executor') {
			getInProcessCargoResponsesExecutor(
				axiosPrivate,
				currentUser?.id,
				DealsPag.currentPage,
				DealsPag.pageLimit,
			).then((res) =>
				setForMeCargosInProcess({
					isLoading: true,
					data: res?.body?.data,
					meta: res?.body?.meta,
				}),
			);
		}
	}, [DealsPag.pageLimit, selectedType.value, currentUser?.roleId]);

	useEffect(() => {
		currentUser?.roleId !== 2 &&
			getCompletedRouteResponses(axiosPrivate, currentUser?.id, DealsPag.currentPage, DealsPag.pageLimit).then(
				(res) =>
					setForMeRoutesComplete({
						isLoading: true,
						data: res?.body?.data,
						meta: res?.body?.meta,
					}),
			);
	}, [DealsPag.pageLimit]);

	useEffect(() => {
		currentUser?.roleId !== 3 &&
			getCompletedCargoResponses(axiosPrivate, currentUser?.id, DealsPag.currentPage, DealsPag.pageLimit).then(
				(res) =>
					setForMeCargosComplete({
						isLoading: true,
						data: res?.body?.data,
						meta: res?.body?.meta,
					}),
			);
	}, [DealsPag.pageLimit]);

	useEffect(() => {
		if (
			currentUser?.roleId !== 3 &&
			tab === 'active' &&
			forMeCargosInProcess.isLoading &&
			selectedType.value === 'owner' &&
			subTabs === 'cargo'
		) {
			getInProcessCargoResponsesOwner(
				axiosPrivate,
				currentUser?.id,
				DealsPag.currentPage,
				DealsPag.pageLimit,
			).then((res) =>
				setForMeCargosInProcess({
					isLoading: true,
					data: res?.body?.data,
					meta: res?.body?.meta,
				}),
			);
		}
		if (
			currentUser?.roleId !== 3 &&
			tab === 'active' &&
			forMeRoutesInProcess.isLoading &&
			selectedType.value === 'owner' &&
			subTabs === 'route'
		) {
			getInProcessRouteResponsesOwner(
				axiosPrivate,
				currentUser?.id,
				DealsPag.currentPage,
				DealsPag.pageLimit,
			).then((res) =>
				setForMeRoutesInProcess({
					isLoading: true,
					data: res?.body?.data,
					meta: res?.body?.meta,
				}),
			);
		}
		if (
			currentUser?.roleId !== 2 &&
			subTabs === 'cargo' &&
			tab === 'active' &&
			forMeCargosInProcess.isLoading &&
			selectedType.value === 'executor'
		) {
			getInProcessCargoResponsesExecutor(
				axiosPrivate,
				currentUser?.id,
				DealsPag.currentPage,
				DealsPag.pageLimit,
			).then((res) =>
				setForMeCargosInProcess({
					isLoading: true,
					data: res?.body?.data,
					meta: res?.body?.meta,
				}),
			);
		}
		if (
			currentUser?.roleId !== 2 &&
			subTabs === 'route' &&
			tab === 'active' &&
			forMeRoutesInProcess.isLoading &&
			selectedType.value === 'executor'
		) {
			getInProcessRouteResponsesExecutor(
				axiosPrivate,
				currentUser?.id,
				DealsPag.currentPage,
				DealsPag.pageLimit,
			).then((res) =>
				setForMeRoutesInProcess({
					isLoading: true,
					data: res?.body?.data,
					meta: res?.body?.meta,
				}),
			);
		}
		currentUser?.roleId !== 2 &&
			subTabs === 'route' &&
			tab === 'archive' &&
			getCompletedRouteResponses(axiosPrivate, currentUser?.id, DealsPag.currentPage, DealsPag.pageLimit).then(
				(res) =>
					setForMeRoutesComplete({
						isLoading: true,
						data: res?.body?.data,
						meta: res?.body?.meta,
					}),
			);
		currentUser?.roleId !== 3 &&
			subTabs === 'cargo' &&
			tab === 'archive' &&
			getCompletedCargoResponses(axiosPrivate, currentUser?.id, DealsPag.currentPage, DealsPag.pageLimit).then(
				(res) =>
					setForMeCargosComplete({
						isLoading: true,
						data: res?.body?.data,
						meta: res?.body?.meta,
					}),
			);
	}, [currentUser?.roleId, DealsPag.currentPage, DealsPag.pageLimit, selectedType.value]);

	useEffect(() => {
		idComplete &&
			completeResponse(axiosPrivate, idComplete).then(() => {
				if (selectedType.value === 'owner' && subTabs === 'cargo') {
					setTimeout(() => {
						getInProcessCargoResponsesOwner(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeCargosInProcess({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
						getCompletedCargoResponses(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeCargosComplete({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
					}, 500);
				} else if (selectedType.value === 'owner' && subTabs === 'route') {
					setTimeout(() => {
						getInProcessRouteResponsesOwner(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeRoutesInProcess({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
						getCompletedRouteResponses(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeRoutesComplete({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
					}, 500);
				} else if (selectedType.value === 'executor' && subTabs === 'cargo') {
					setTimeout(() => {
						getInProcessCargoResponsesExecutor(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeCargosInProcess({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
						getCompletedCargoResponses(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeCargosComplete({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
					}, 500);
				} else {
					setTimeout(() => {
						getInProcessRouteResponsesExecutor(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeRoutesInProcess({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
						getCompletedRouteResponses(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeRoutesComplete({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
					}, 500);
				}
			});
	}, [idComplete]);

	useEffect(() => {
		idDelete &&
			rejectResponse(axiosPrivate, idDelete).then(() => {
				if (selectedType.value === 'owner' && subTabs === 'cargo') {
					setTimeout(() => {
						getInProcessCargoResponsesOwner(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeCargosInProcess({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
					}, 500);
				} else if (selectedType.value === 'owner' && subTabs === 'route') {
					setTimeout(() => {
						getInProcessRouteResponsesOwner(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeRoutesInProcess({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
					}, 500);
				} else if (selectedType.value === 'executor' && subTabs === 'cargo') {
					setTimeout(() => {
						getInProcessCargoResponsesExecutor(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeCargosInProcess({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
					}, 500);
				} else {
					setTimeout(() => {
						getInProcessRouteResponsesExecutor(
							axiosPrivate,
							currentUser?.id,
							DealsPag.currentPage,
							DealsPag.pageLimit,
						).then((res) =>
							setForMeRoutesInProcess({
								isLoading: true,
								data: res?.body?.data,
								meta: res?.body?.meta,
							}),
						);
					}, 500);
				}
			});
	}, [idDelete]);

	useEffect(
		() => {
            if (subTabs === 'cargo' && tab === 'active')
			//@ts-ignore
				setPaginationItemsAmount(forMeCargosInProcess?.meta?.total || 0);
                if (subTabs === 'route' && tab === 'active')
                //@ts-ignore
				setPaginationItemsAmount(forMeRoutesInProcess?.meta?.total || 0);
                if (subTabs === 'cargo' && tab === 'archive')
                //@ts-ignore
				setPaginationItemsAmount(forMeCargosComplete?.meta?.total || 0);
                if (subTabs === 'route' && tab === 'archive')
                //@ts-ignore
				setPaginationItemsAmount(forMeRoutesComplete?.meta?.total || 0);
		},
		[
			tab,
			subTabs,
            //@ts-ignore
			forMeCargosInProcess?.meta?.total,
            //@ts-ignore
			forMeRoutesInProcess?.meta?.total,
            //@ts-ignore
			forMeRoutesComplete?.meta?.total,
            //@ts-ignore
			forMeCargosComplete?.meta?.total,
		],
	);

	useEffect(() => {
		if (subTabs === 'cargo' && tab === 'active') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (subTabs === 'route' && tab === 'active') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (subTabs === 'cargo' && tab === 'archive') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (subTabs === 'route' && tab === 'archive') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
	}, [subTabs, tab]);

	useEffect(() => {
		if (
			subTabs === 'cargo' &&
			tab === 'active' &&
			forMeCargosInProcess?.data?.length === 0 &&
			selectedType?.value === 'owner'
		) {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (
			subTabs === 'route' &&
			tab === 'active' &&
			forMeRoutesInProcess?.data?.length === 0 &&
			selectedType?.value === 'owner'
		) {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (
			subTabs === 'cargo' &&
			tab === 'active' &&
			forMeCargosInProcess?.data?.length === 0 &&
			selectedType?.value === 'executor'
		) {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (
			subTabs === 'route' &&
			tab === 'active' &&
			forMeRoutesInProcess?.data?.length === 0 &&
			selectedType?.value === 'executor'
		) {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
	}, [forMeCargosInProcess?.data?.length, forMeRoutesInProcess?.data?.length, subTabs, tab]);

	const returnerTotalsInProcess = () => {
		if (forMeRoutesInProcess?.isLoading && forMeCargosInProcess?.isLoading) {
			//@ts-ignore
			return forMeRoutesInProcess?.meta?.total + forMeCargosInProcess?.meta?.total;
		} else if (forMeCargosInProcess?.isLoading) {
			//@ts-ignore
			return forMeCargosInProcess?.meta?.total;
		} else if (forMeRoutesInProcess?.isLoading) {
			//@ts-ignore
			return forMeRoutesInProcess?.meta?.total;
		} else {
			return 0;
		}
	};

	const returnerTotalsComplete = () => {
		if (forMeRoutesComplete?.isLoading && forMeCargosComplete?.isLoading) {
			//@ts-ignore
			return forMeRoutesComplete?.meta?.total + forMeCargosComplete?.meta?.total;
		} else if (forMeCargosComplete?.isLoading) {
			//@ts-ignore
			return forMeCargosComplete?.meta?.total;
		} else if (forMeRoutesComplete?.isLoading) {
			//@ts-ignore
			return forMeRoutesComplete?.meta?.total;
		} else {
			return 0;
		}
	};

	const [mob, setMob] = useState(window.matchMedia('(max-width: 1200px)').matches);

	useEffect(() => {
		function updateView() {
			if (window.matchMedia('(max-width: 1200px)').matches) {
				setMob(true);
			} else {
				setMob(false);
			}
		}

		window.addEventListener('resize', updateView);
		updateView();
		return () => window.removeEventListener('resize', updateView);
	}, []);

	//Offers (Responses)

	const [incomingsCargoResponses, setIncomingsCargoResponses] = useState({
		isLoading: false,
		error: null,
		meta: null,
		items: [],
	});
	const [incomingsRouteResponses, setIncomingsRouteResponses] = useState({
		isLoading: false,
		error: null,
		meta: null,
		items: [],
	});
	const [outgoingsCargoResponses, setOutgoingsCargoResponses] = useState({
		isLoading: false,
		error: null,
		meta: null,
		items: [],
	});
	const [outgoingsRouteResponses, setOutgoingsRouteResponses] = useState({
		isLoading: false,
		error: null,
		meta: null,
		items: [],
	});

	const sendIncomingsCargoRequest = (page, limit) => {
		getIncomingsCargoResponses(axiosPrivate, currentUser?.id, page, limit)
			.then((result) =>
				setIncomingsCargoResponses((prev) => ({
					...prev,
					isLoading: true,
					meta: result?.body?.meta,
					items: result?.body?.data,
				})),
			)
			.catch((error) => setIncomingsCargoResponses((prev) => ({ ...prev, isLoading: true, error })));
	};
	const sendIncomingsRouteRequest = (page, limit) => {
		getIncomingsRouteResponses(axiosPrivate, currentUser?.id, page, limit)
			.then((result) =>
				setIncomingsRouteResponses((prev) => ({
					...prev,
					isLoading: true,
					meta: result?.body?.meta,
					items: result?.body?.data,
				})),
			)
			.catch((error) => setIncomingsRouteResponses((prev) => ({ ...prev, isLoading: true, error })));
	};

	const sendOutgoingsCargoRequest = (page, limit) => {
		getOutgoingsCargoResponses(axiosPrivate, currentUser?.id, page, limit)
			.then((result) =>
				setOutgoingsCargoResponses((prev) => ({
					...prev,
					isLoading: true,
					meta: result?.body?.meta,
					items: result?.body?.data,
				})),
			)
			.catch((error) => setOutgoingsCargoResponses((prev) => ({ ...prev, isLoading: true, error })));
	};

	const sendOutgoingsRouteRequest = (page, limit) => {
		getOutgoingsRouteResponses(axiosPrivate, currentUser?.id, page, limit)
			.then((result) =>
				setOutgoingsRouteResponses((prev) => ({
					...prev,
					isLoading: true,
					meta: result?.body?.meta,
					items: result?.body?.data,
				})),
			)
			.catch((error) => setOutgoingsRouteResponses((prev) => ({ ...prev, isLoading: true, error })));
	};

	useEffect(() => {
		currentUser?.roleId !== 3 && sendIncomingsCargoRequest(DealsPag.currentPage, DealsPag.pageLimit);
		currentUser?.roleId !== 2 && sendIncomingsRouteRequest(DealsPag.currentPage, DealsPag.pageLimit);
		currentUser?.roleId !== 3 && sendOutgoingsCargoRequest(DealsPag.currentPage, DealsPag.pageLimit);
		currentUser?.roleId !== 2 && sendOutgoingsRouteRequest(DealsPag.currentPage, DealsPag.pageLimit);
	}, [currentUser?.roleId]);

	useEffect(() => {
		subTabs === 'cargo' &&
			tab === 'active' &&
			incomingsCargoResponses?.isLoading &&
			sendIncomingsCargoRequest(DealsPag.currentPage, DealsPag.pageLimit);
		subTabs === 'route' &&
			tab === 'active' &&
			incomingsCargoResponses?.isLoading &&
			sendIncomingsRouteRequest(DealsPag.currentPage, DealsPag.pageLimit);
		subTabs === 'cargo' && tab === 'archive' && sendOutgoingsCargoRequest(DealsPag.currentPage, DealsPag.pageLimit);
		subTabs === 'route' && tab === 'archive' && sendOutgoingsRouteRequest(DealsPag.currentPage, DealsPag.pageLimit);
	}, [DealsPag.currentPage, DealsPag.pageLimit]);

	useEffect(() => setSubTabs(() => (currentUser?.roleId === 3 && 'route') || 'cargo'), [currentUser?.roleId]);

	useEffect(() => {
		if (subTabs === 'cargo' && tab === 'active')
			setPaginationItemsAmount(incomingsCargoResponses?.meta?.total || 0);
		if (subTabs === 'route' && tab === 'active')
			setPaginationItemsAmount(incomingsRouteResponses?.meta?.total || 0);
		if (subTabs === 'cargo' && tab === 'archive')
			setPaginationItemsAmount(outgoingsCargoResponses?.meta?.total || 0);
		if (subTabs === 'route' && tab === 'archive')
			setPaginationItemsAmount(outgoingsRouteResponses?.meta?.total || 0);
	}, [
		incomingsCargoResponses?.meta?.total,
		incomingsRouteResponses?.meta?.total,
		outgoingsCargoResponses?.meta?.total,
		outgoingsRouteResponses?.meta?.total,
		subTabs,
		tab,
	]);

	useEffect(() => {
		if (incomingsRouteResponses?.items?.length === 0 && subTabs === 'route' && tab === 'active') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (incomingsCargoResponses?.items?.length === 0 && subTabs === 'cargo' && tab === 'active') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (outgoingsCargoResponses?.items?.length === 0 && subTabs === 'cargo' && tab === 'archive') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (outgoingsRouteResponses?.items?.length === 0 && subTabs === 'route' && tab === 'archive') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
	}, [
		tab,
		subTabs,
		incomingsCargoResponses?.items?.length,
		incomingsRouteResponses?.items?.length,
		outgoingsCargoResponses?.items?.length,
		outgoingsRouteResponses?.items?.length,
	]);

	useEffect(() => {
		if (subTabs === 'cargo' && tab === 'active') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (subTabs === 'route' && tab === 'active') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (subTabs === 'cargo' && tab === 'archive') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
		if (subTabs === 'route' && tab === 'archive') {
			DealsPag.setCurrentPage(1);
			DealsPag.setStartingPage(1);
		}
	}, [subTabs, tab]);

	useEffect(() => {
		idComplete?.idResponse &&
			acceptResponse(axiosPrivate, idComplete?.idResponse, {
				routeId: idComplete?.routeId,
				cargoId: idComplete?.cargoId,
				userId: currentUser?.id,
			})
				.then(() => {
					if (subTabs === 'cargo') {
						setTimeout(() => {
							sendIncomingsCargoRequest(DealsPag.currentPage, DealsPag.pageLimit);
						}, 300);
					} else {
						setTimeout(() => {
							sendIncomingsRouteRequest(DealsPag.currentPage, DealsPag.pageLimit);
						}, 300);
					}
					setIdComplete({ idResponse: null, routeId: null, cargoId: null });
				})
				.catch();
	}, [idComplete?.routeId, idComplete?.cargoId, idComplete?.idResponse, subTabs]);

	useEffect(() => {
		idDelete &&
			rejectResponse(axiosPrivate, idDelete).then(() => {
				if (tab === 'archive') {
					if (subTabs === 'cargo') {
						sendOutgoingsCargoRequest(DealsPag.currentPage, DealsPag.pageLimit);
					} else {
						sendOutgoingsRouteRequest(DealsPag.currentPage, DealsPag.pageLimit);
					}
				}
				if (tab === 'active') {
					if (subTabs === 'cargo') {
						sendIncomingsCargoRequest(DealsPag.currentPage, DealsPag.pageLimit);
					} else {
						sendIncomingsRouteRequest(DealsPag.currentPage, DealsPag.pageLimit);
					}
				}
				setIdDelete(null);
			});
	}, [idDelete]);

	const returnerTotalsInComing = () => {
		if (incomingsRouteResponses?.isLoading && incomingsCargoResponses?.isLoading) {
			return incomingsRouteResponses?.meta?.total + incomingsCargoResponses?.meta?.total;
		} else if (incomingsCargoResponses?.isLoading) {
			return incomingsCargoResponses?.meta?.total;
		} else if (incomingsRouteResponses?.isLoading) {
			return incomingsRouteResponses?.meta?.total;
		} else {
			return 0;
		}
	};

	const returnerTotalsOutGoing = () => {
		if (outgoingsRouteResponses?.isLoading && outgoingsCargoResponses?.isLoading) {
			return outgoingsRouteResponses?.meta?.total + outgoingsCargoResponses?.meta?.total;
		} else if (outgoingsCargoResponses?.isLoading) {
			return outgoingsCargoResponses?.meta?.total;
		} else if (outgoingsRouteResponses?.isLoading) {
			return outgoingsRouteResponses?.meta?.total;
		} else {
			return 0;
		}
	};

	const forCargoInCom = () => {
		if (selectedType.value === 'owner' && incomingsCargoResponses?.isLoading) {
			return incomingsCargoResponses?.meta?.total;
		} else {
			return 0;
		}
	};

	const forCargoOut = () => {
		if (selectedType.value === 'executor' && outgoingsCargoResponses?.isLoading) {
			return outgoingsCargoResponses?.meta?.total;
		} else {
			return 0;
		}
	};

	const forRouteInCom = () => {
		if (selectedType.value === 'owner' && incomingsRouteResponses?.isLoading) {
			return incomingsRouteResponses?.meta?.total;
		} else {
			return 0;
		}
	};

	const forRouteOut = () => {
		if (selectedType.value === 'executor' && outgoingsRouteResponses?.isLoading) {
			return outgoingsRouteResponses?.meta?.total;
		} else {
			return 0;
		}
	};

	return (
		<div className="box px-0 p-sm-4 p-xl-5">
			<Link to="/account" className="fs-12 fw-5 d-block d-lg-none mb-3 mb-sm-5">
				<span className="green fs-15 me-2">⟵</span> Назад
			</Link>
			<h1 className="dark-blue text-center d-lg-none">Мои сделки</h1>
			<div
				className="d-flex justify-content-between fs-12 fw-5 title-font mb-4 mb-xl-5"
				style={mob ? { flexDirection: 'row' } : { flexDirection: 'column' }}
			>
				<div className="d-none d-xl-flex">
					<button
						type="button"
						className={tab === 'offer' ? 'active tab-btn ms-3 ms-sm-4' : 'tab-btn ms-3 ms-sm-4'}
						onClick={() => {
							setTab('offer');
							setSearch({ stage: 'offer' });
						}}
					>
						{`Предложения ${
							selectedType.value === 'owner' ? returnerTotalsInComing() : returnerTotalsOutGoing()
						}`}
					</button>
					<button
						type="button"
						className={tab === 'open' ? 'active tab-btn ms-3 ms-sm-4' : 'tab-btn ms-3 ms-sm-4'}
						onClick={() => {
							setTab('open');
							setSearch({ stage: 'open' });
						}}
					>
						На согласовании ({returnerTotalsInProcess()})
					</button>
					<button
						type="button"
						className={tab === 'active' ? 'active tab-btn ms-3 ms-sm-4' : 'tab-btn ms-3 ms-sm-4'}
						onClick={() => {
							setTab('active');
							setSearch({ stage: 'active' });
						}}
					>
						В работе ({returnerTotalsInProcess()})
					</button>
					<button
						type="button"
						className={tab === 'done' ? 'active tab-btn ms-3 ms-sm-4' : 'tab-btn ms-3 ms-sm-4'}
						onClick={() => {
							setTab('done');
							setSearch({ stage: 'done' });
						}}
					>
						Ожидающие закрытия ({returnerTotalsComplete()})
					</button>
					<button
						type="button"
						className={tab === 'archive' ? 'active tab-btn ms-3 ms-sm-4' : 'tab-btn ms-3 ms-sm-4'}
						onClick={() => {
							setTab('archive');
							setSearch({ stage: 'archive' });
						}}
					>
						Архив ({returnerTotalsComplete()})
					</button>
				</div>
				<div className="d-xl-none" style={{ width: '250px', marginTop: '20px' }}>
					<Select
						isSearchable={false}
						classNamePrefix="react-select"
						options={dealStages}
						defaultValue={dealStages[0]}
						onChange={(val) => {
							setTab(val.value);
						}}
					/>
				</div>
				<div style={{ width: '250px', marginTop: '20px' }}>
					<Select
						isSearchable={false}
						classNamePrefix="react-select"
						options={memberRoles}
						defaultValue={memberRoles[0]}
						onChange={(val) => {
							setSelectedType({ value: val.value, label: val.label });
						}}
					/>
				</div>
			</div>
			{tab === 'offer' && (
				<Tabs activeKey={subTabs} className="responses-tabs mb-3" onSelect={(eventKey) => setSubTabs(eventKey)}>
					{!(currentUser?.roleId === 3) && (
						<Tab
							eventKey="cargo"
							title={`Грузы (${selectedType.value === 'owner' ? forCargoInCom() : forCargoOut()})`}
						>
							<div className="row row-cols-sm-2 row-cols-xxl-3 g-3 g-md-4">
								{selectedType.value === 'owner' ? (
									incomingsCargoResponses?.isLoading ? (
										incomingsCargoResponses?.items?.length ? (
											incomingsCargoResponses?.items?.map((item) => (
												<div key={item.id} className="d-flex">
													<ResponseCard
														inWork={false}
														id={item.id}
														type={item.status}
														userId={item.user.id}
														subject={item.user.subject}
														name={item.user.fullName}
														company={item.user.companyName}
														img={item.user.avatar}
														//@ts-ignore
														callbackComplete={(idResponse, idCargo) =>
															setIdComplete({ idResponse, cargoId: idCargo })
														}
														callbackDelete={(id) => setIdDelete(id)}
														idCargo={item.cargoId}
														cargo={item.cargo}
													/>
												</div>
											))
										) : (
											<h6 className="text-center w-100 p-5">Откликов нет</h6>
										)
									) : (
										<div className="w-100 d-flex justify-content-center">
											<Loader color="#545454" />
										</div>
									)
								) : outgoingsCargoResponses?.isLoading ? (
									outgoingsCargoResponses?.items?.length ? (
										outgoingsCargoResponses?.items?.map((item) => (
											<div key={item.id} className="d-flex">
												<ResponseCard
													inWork={false}
													id={item.id}
													type={2}
													userId={item.user.id}
													subject={item.user.subject}
													name={item.user.fullName}
													company={item.user.companyName}
													img={item.user.avatar}
													callbackDelete={(id) => setIdDelete(id)}
													idCargo={item.cargoId}
													cargo={item.cargo}
												/>
											</div>
										))
									) : (
										<h6 className="text-center w-100 p-5">Откликов нет</h6>
									)
								) : (
									<div className="w-100 d-flex justify-content-center">
										<Loader color="#545454" />
									</div>
								)}
							</div>
						</Tab>
					)}
					{!(currentUser?.roleId === 2) && (
						<Tab
							eventKey="route"
							title={`Маршруты (${selectedType.value === 'owner' ? forRouteInCom() : forRouteOut()})`}
						>
							<div className="row row-cols-sm-2 row-cols-xxl-3 g-3 g-md-4">
								{selectedType.value === 'owner' ? (
									incomingsRouteResponses?.isLoading ? (
										incomingsRouteResponses?.items?.length ? (
											incomingsRouteResponses?.items?.map((item) => (
												<div key={item.id}>
													<ResponseCard
														inWork={false}
														id={item.id}
														type={item.status}
														userId={item.user.id}
														subject={item.user.subject}
														name={item.user.fullName}
														company={item.user.companyName}
														img={item.user.avatar}
														//@ts-ignore
														callbackComplete={(idResponse, idRoute) =>
															setIdComplete({ idResponse, routeId: idRoute })
														}
														callbackDelete={(id) => setIdDelete(id)}
														idRoute={item.routeId}
														route={item.route}
													/>
												</div>
											))
										) : (
											<h6 className="text-center w-100 p-5">Откликов нет</h6>
										)
									) : (
										<div className="w-100 d-flex justify-content-center">
											<Loader color="#545454" />
										</div>
									)
								) : outgoingsRouteResponses?.isLoading ? (
									outgoingsRouteResponses?.items?.length ? (
										outgoingsRouteResponses?.items?.map((item) => (
											<div key={item.id}>
												<ResponseCard
													inWork={false}
													id={item.id}
													type={2}
													userId={item.user.id}
													subject={item.user.subject}
													name={item.user.fullName}
													company={item.user.companyName}
													img={item.user.avatar}
													callbackDelete={(id) => setIdDelete(id)}
													idRoute={item.routeId}
													route={item.route}
												/>
											</div>
										))
									) : (
										<h6 className="text-center w-100 p-5">Откликов нет</h6>
									)
								) : (
									<div className="w-100 d-flex justify-content-center">
										<Loader color="#545454" />
									</div>
								)}
							</div>
						</Tab>
					)}
				</Tabs>
			)}
			{tab === 'open' && (
				<Tabs activeKey={subTabs} className="mb-3" onSelect={(eventKey) => setSubTabs(eventKey)}>
					{currentUser?.roleId !== 3 && (
						<Tab
							eventKey="cargo"
							//@ts-ignore
							title={`Грузы (${forMeCargosComplete?.meta?.total ? forMeCargosComplete.meta.total : '0'})`}
						>
							<div className="row row-cols-sm-2 row-cols-xxl-3 g-3 g-md-4">
								{forMeCargosComplete?.isLoading ? (
									forMeCargosComplete?.data?.length ? (
										forMeCargosComplete?.data?.map((cargo, index) => (
											<div key={index}>
												<ResponseCard
													inWork={true}
													id={cargo.id}
													userId={cargo.user.id}
													type={cargo.status}
													name={cargo.user.fullName}
													company={cargo.companyName}
													img={cargo.user.avatar}
													idCargo={cargo.cargoId}
													cargo={cargo.cargo}
												/>
											</div>
										))
									) : (
										<h6 className="text-center w-100 p-5">Выполненных грузов нет</h6>
									)
								) : (
									<div className="w-100 d-flex justify-content-center">
										<Loader color="#545454" />
									</div>
								)}
							</div>
						</Tab>
					)}
					{currentUser?.roleId !== 2 && (
						<Tab
							eventKey="route"
							title={`Маршруты (${
                                //@ts-ignore
								forMeRoutesComplete?.meta?.total ? forMeRoutesComplete.meta.total : '0'
							})`}
						>
							<div className="row row-cols-sm-2 row-cols-xxl-3 g-3 g-md-4">
								{forMeRoutesComplete?.isLoading ? (
									forMeRoutesComplete?.data?.length ? (
										forMeRoutesComplete?.data?.map((route, index) => (
											<div key={index}>
												<ResponseCard
													inWork={true}
													id={route.id}
													userId={route.user.id}
													type={route.status}
													name={route.user.fullName}
													company={route.companyName}
													img={route.user.avatar}
													idRoute={route.routeId}
													route={route.route}
												/>
											</div>
										))
									) : (
										<h6 className="text-center w-100 p-5">Выполненных маршрутов нет</h6>
									)
								) : (
									<div className="w-100 d-flex justify-content-center">
										<Loader color="#545454" />
									</div>
								)}
							</div>
						</Tab>
					)}
				</Tabs>
			)}
			{tab === 'active' && (
				<Tabs activeKey={subTabs} className="mb-3" onSelect={(eventKey) => setSubTabs(eventKey)}>
					{currentUser?.roleId !== 3 && (
						<Tab
							eventKey="cargo"
							title={`Грузы (${
                                //@ts-ignore
								forMeCargosInProcess?.isLoading ? forMeCargosInProcess?.meta?.total : '0'
							})`}
						>
							<div className="row row-cols-sm-2 row-cols-xxl-3 g-3 g-md-4">
								{forMeCargosInProcess?.isLoading ? (
									forMeCargosInProcess?.data?.length ? (
										forMeCargosInProcess?.data?.map((cargo, index) => (
											<div key={index}>
												<ResponseCard
													inWork={true}
													id={cargo.id}
													type={cargo.status}
													userId={cargo.user.id}
													subject={cargo.user.subject}
													name={cargo.user.fullName}
													company={cargo.user.companyName}
													img={cargo.user.avatar}
													callbackComplete={(id) => setIdComplete(id)}
													callbackDelete={(id) => setIdDelete(id)}
													idCargo={cargo.cargoId}
													cargo={cargo.cargo}
												/>
											</div>
										))
									) : (
										<h6 className="text-center w-100 p-5">Текущих грузов нет</h6>
									)
								) : (
									<div className="w-100 d-flex justify-content-center">
										<Loader color="#545454" />
									</div>
								)}
							</div>
						</Tab>
					)}
					{currentUser?.roleId !== 2 && (
						<Tab
							eventKey="route"
							title={`Маршруты (${
                                //@ts-ignore
								forMeRoutesInProcess?.meta?.total ? forMeRoutesInProcess?.meta?.total : '0'
							})`}
							onClick={() => DealsPag.setCurrentPage(1)}
						>
							<div className="row row-cols-sm-2 row-cols-xxl-3 g-3 g-md-4">
								{forMeRoutesInProcess?.isLoading ? (
									forMeRoutesInProcess?.data?.length ? (
										forMeRoutesInProcess?.data?.map((route, index) => (
											<div key={index}>
												<ResponseCard
													inWork={true}
													id={route.id}
													userId={route.user.id}
													type={route.status}
													name={route.user.fullName}
													company={route.companyName}
													img={route.user.avatar}
													callbackComplete={(id) => setIdComplete(id)}
													callbackDelete={(id) => setIdDelete(id)}
													idRoute={route.routeId}
													route={route.route}
												/>
											</div>
										))
									) : (
										<h6 className="text-center w-100 p-5">Текущих маршрутов нет</h6>
									)
								) : (
									<div className="w-100 d-flex justify-content-center">
										<Loader color="#545454" />
									</div>
								)}
							</div>
						</Tab>
					)}
				</Tabs>
			)}
			{tab === 'done' && (
				<Tabs activeKey={subTabs} className="mb-3" onSelect={(eventKey) => setSubTabs(eventKey)}>
					{currentUser?.roleId !== 3 && (
						<Tab
							eventKey="cargo"
							//@ts-ignore
							title={`Грузы (${forMeCargosComplete?.meta?.total ? forMeCargosComplete.meta.total : '0'})`}
						>
							<div className="row row-cols-sm-2 row-cols-xxl-3 g-3 g-md-4">
								{forMeCargosComplete?.isLoading ? (
									forMeCargosComplete?.data?.length ? (
										forMeCargosComplete?.data?.map((cargo, index) => (
											<div key={index}>
												<ResponseCard
													inWork={true}
													id={cargo.id}
													userId={cargo.user.id}
													type={cargo.status}
													name={cargo.user.fullName}
													company={cargo.companyName}
													img={cargo.user.avatar}
													idCargo={cargo.cargoId}
													cargo={cargo.cargo}
												/>
											</div>
										))
									) : (
										<h6 className="text-center w-100 p-5">Выполненных грузов нет</h6>
									)
								) : (
									<div className="w-100 d-flex justify-content-center">
										<Loader color="#545454" />
									</div>
								)}
							</div>
						</Tab>
					)}
					{currentUser?.roleId !== 2 && (
						<Tab
							eventKey="route"
							title={`Маршруты (${
                                //@ts-ignore
								forMeRoutesComplete?.meta?.total ? forMeRoutesComplete.meta.total : '0'
							})`}
						>
							<div className="row row-cols-sm-2 row-cols-xxl-3 g-3 g-md-4">
								{forMeRoutesComplete?.isLoading ? (
									forMeRoutesComplete?.data?.length ? (
										forMeRoutesComplete?.data?.map((route, index) => (
											<div key={index}>
												<ResponseCard
													inWork={true}
													id={route.id}
													userId={route.user.id}
													type={route.status}
													name={route.user.fullName}
													company={route.companyName}
													img={route.user.avatar}
													idRoute={route.routeId}
													route={route.route}
												/>
											</div>
										))
									) : (
										<h6 className="text-center w-100 p-5">Выполненных маршрутов нет</h6>
									)
								) : (
									<div className="w-100 d-flex justify-content-center">
										<Loader color="#545454" />
									</div>
								)}
							</div>
						</Tab>
					)}
				</Tabs>
			)}
			{tab === 'archive' && (
				<Tabs activeKey={subTabs} className="mb-3" onSelect={(eventKey) => setSubTabs(eventKey)}>
					{currentUser?.roleId !== 3 && (
						<Tab
							eventKey="cargo"
							//@ts-ignore
							title={`Грузы (${forMeCargosComplete?.meta?.total ? forMeCargosComplete.meta.total : '0'})`}
						>
							<div className="row row-cols-sm-2 row-cols-xxl-3 g-3 g-md-4">
								{forMeCargosComplete?.isLoading ? (
									forMeCargosComplete?.data?.length ? (
										forMeCargosComplete?.data?.map((cargo, index) => (
											<div key={index}>
												<ResponseCard
													inWork={true}
													id={cargo.id}
													userId={cargo.user.id}
													type={cargo.status}
													name={cargo.user.fullName}
													company={cargo.companyName}
													img={cargo.user.avatar}
													idCargo={cargo.cargoId}
													cargo={cargo.cargo}
												/>
											</div>
										))
									) : (
										<h6 className="text-center w-100 p-5">Выполненных грузов нет</h6>
									)
								) : (
									<div className="w-100 d-flex justify-content-center">
										<Loader color="#545454" />
									</div>
								)}
							</div>
						</Tab>
					)}
					{currentUser?.roleId !== 2 && (
						<Tab
							eventKey="route"
							title={`Маршруты (${
                                //@ts-ignore
								forMeRoutesComplete?.meta?.total ? forMeRoutesComplete.meta.total : '0'
							})`}
						>
							<div className="row row-cols-sm-2 row-cols-xxl-3 g-3 g-md-4">
								{forMeRoutesComplete?.isLoading ? (
									forMeRoutesComplete?.data?.length ? (
										forMeRoutesComplete?.data?.map((route, index) => (
											<div key={index}>
												<ResponseCard
													inWork={true}
													id={route.id}
													userId={route.user.id}
													type={route.status}
													name={route.user.fullName}
													company={route.companyName}
													img={route.user.avatar}
													idRoute={route.routeId}
													route={route.route}
												/>
											</div>
										))
									) : (
										<h6 className="text-center w-100 p-5">Выполненных маршрутов нет</h6>
									)
								) : (
									<div className="w-100 d-flex justify-content-center">
										<Loader color="#545454" />
									</div>
								)}
							</div>
						</Tab>
					)}
				</Tabs>
			)}
			<div className="mt-4">
				{/* @ts-ignore */}
				<Pagination
					pageLimit={DealsPag.pageLimit}
					currentPage={DealsPag.currentPage}
					setCurrentPage={DealsPag.setCurrentPage}
					pagesDisplayedLimit={3}
					itemsAmount={paginationItemsAmount}
					startingPage={DealsPag.startingPage}
					setStartingPage={DealsPag.setStartingPage}
				/>
			</div>
		</div>
	);
}
