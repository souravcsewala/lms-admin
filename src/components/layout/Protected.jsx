import { useSelector,useDispatch } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import { useEffect } from "react";
import {checkTokenExpiration} from "../../redux/reducers/authSlice"

const Protected = ({
  isAdminRoute = false,
  isFacultyRoute = false,
  children,
}) => {
  const dispatch = useDispatch();
  const { isAuthenticated, role } = useSelector((state) => state.auth);

  useEffect(() => {
    
    dispatch(checkTokenExpiration());
  }, [dispatch]);
 
  const isAdmin = role === 'admin' || role === 'student';
  const isFaculty = role === 'faculty' || role === 'student';

  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // Redirect to access denied if not faculty or admin
  if (!isFaculty && !isAdmin) {
    return <Navigate replace to="/access-denied" />;
  }

  // Redirect to access denied if not admin and the route requires admin
  if (isAdminRoute && !isAdmin) {
    return <Navigate replace to="/access-denied" />;
  }

  // Redirect to access denied if not faculty and the route requires faculty
  if (isFacultyRoute && !isFaculty) {
    return <Navigate replace to="/access-denied" />;
  }

  // Render children or outlet for nested routes
  return children ? children : <Outlet />;
};

export default Protected;
