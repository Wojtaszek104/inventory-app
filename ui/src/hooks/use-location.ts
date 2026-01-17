import {
  useLocation as useReactRouterLocation,
  useNavigate,
} from "react-router-dom";

// Custom hook for useLocation()
export const useLocation = () => {
  const location = useReactRouterLocation();
  const navigate = useNavigate();
  return {
    pathname: location.pathname,
    navigate,
    search: location.search,
  };
};
