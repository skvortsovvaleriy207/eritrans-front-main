//Libs
import { useDispatch, useSelector } from "react-redux";
//Modules
import axiosPrivate from "../axiosPrivate";
import { setCurrentUser } from "../../app/store/reducers/currentUser";
import apiRoutes from "../../app/config/apiRoutes";

const useRefreshToken = () => {
  const dispatch = useDispatch();
  // const currentUser = useSelector((state) => state.currentUser.data);

  const refreshToken = async () => {
    try {
      const response = await axiosPrivate.get(apiRoutes.REFRESH_TOKEN);
      const {token, user} = response.data.body;
      const payload = { token, user };

      dispatch(setCurrentUser(payload));
      return token;
    } catch (error) {
      console.log(error);
      return;
    }
  };

  return refreshToken;
};

export default useRefreshToken;
