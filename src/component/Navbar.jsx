import React from "react";
import "./Navbar.css";
import logo from "../assets/iocl-logo.png";

function Navbar({ page, setPage, setIsLoggedin }) {

    return (

        <nav className="navbar">

            {/* Left Side Logo */}

            <div className="navbar-left">

                <img
                    src={logo}
                    alt="IOCL Logo"
                    className="navbar-logo"
                />

            </div>

            {/* Right Side Buttons */}

            <div className="nav-links">

                <button
                    className={page === "dashboard" ? "active" : ""}
                    onClick={() => setPage("dashboard")}
                >
                    Dashboard
                </button>

                <button
                    className={page === "addAsset" ? "active" : ""}
                    onClick={() => setPage("addAsset")}
                >
                    Add Asset
                </button>

                <button
                    className={page === "inventory" ? "active" : ""}
                    onClick={() => setPage("inventory")}
                >
                    Inventory
                </button>

                <button
                    className={page === "complaints" ? "active" : ""}
                    onClick={() => setPage("complaints")}
                >
                    Complaints
                </button>

                <button
                    className="logout-btn"
                    onClick={() => setIsLoggedin(false)}
                >
                    Logout
                </button>

            </div>

        </nav>
    );
}

export default Navbar;