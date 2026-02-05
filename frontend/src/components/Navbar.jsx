import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Tractor, LogOut, Menu } from "lucide-react";
import { useState } from "react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-md navbar-light bg-white shadow-sm sticky-top z-3">
      <div className="container">
        <Link
          to="/farmer"
          className="navbar-brand d-flex align-items-center gap-2"
        >
          <Tractor className="text-success" size={32} />
          <span className="fw-bold fs-4 text-dark">AgriConnect</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-controls="navbarContent"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation"
        >
          <Menu size={24} />
        </button>

        <div
          className={`collapse navbar-collapse ${isMenuOpen ? "show" : ""}`}
          id="navbarContent"
        >
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-center">
            <li className="nav-item">
              <Link
                to="/farmer"
                className="nav-link text-dark hover-success px-3 fw-medium"
              >
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link
                to="/farmer/profile"
                className="nav-link text-dark hover-success px-3 fw-medium d-flex align-items-center gap-2"
              >
                {user?.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt="Profile"
                    className="rounded-circle object-fit-cover"
                    style={{
                      width: "28px",
                      height: "28px",
                      border: "1px solid #dee2e6",
                    }}
                  />
                ) : (
                  <div
                    className="rounded-circle bg-success bg-opacity-10 d-flex align-items-center justify-content-center text-success fw-bold"
                    style={{ width: "28px", height: "28px", fontSize: "12px" }}
                  >
                    {user?.fullName?.charAt(0) || "U"}
                  </div>
                )}
                My Profile
              </Link>
            </li>
            <li className="nav-item ms-md-2">
              <button
                onClick={handleLogout}
                className="btn btn-outline-danger btn-sm d-flex align-items-center gap-2 fw-medium"
              >
                <LogOut size={16} /> Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
