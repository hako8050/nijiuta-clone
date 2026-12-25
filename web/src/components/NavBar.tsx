import { NavLink } from "react-router-dom";
import "./NavBar.css";

export function NavBar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-logo">にじうた</NavLink>

        <nav className="navbar-nav">
          <NavLink to="/weekly" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            WEEKLY
          </NavLink>
          <NavLink to="/new" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            NEW
          </NavLink>
          <NavLink to="/livers" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            LIVERS
          </NavLink>
        </nav>

        <div className="navbar-right" />
      </div>
    </header>
  );
}
