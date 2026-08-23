import { useContext } from "react";
import { Route, Redirect } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

function ProtectedRoute({ component: Component, ...rest }) {
  const { isAuthenticated, loading, openAuthModal } = useContext(AuthContext);

  return (
    <Route
      {...rest}
      render={(props) => {
        if (loading) {
          return (
            <div className="app-container flex-center" style={{ minHeight: "100vh", color: "#fff" }}>
              <p>Loading session...</p>
            </div>
          );
        }

        if (!isAuthenticated) {
          openAuthModal("login", "Please login or create an account to play games!");
          return <Redirect to="/games" />;
        }

        return <Component {...props} />;
      }}
    />
  );
}

export default ProtectedRoute;
