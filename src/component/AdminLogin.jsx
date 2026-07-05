import React, { useState, useEffect } from "react";
import "./AdminLogin.css";
import logo from "../assets/iocl-logo.png";

function AdminLogin({ setIsLoggedin }) {
    useEffect(() => {
        document.title = "Login | Asset Management";
    }, []);
    const [formData, setFormData] = useState({
        adminId: "",
        password: "",
    });
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setError("");
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Admin LogIn Data:", formData);

        if (String(formData.adminId) === "1234" && formData.password === "yoshita") {
            setError("");
            setIsLoggedin(true);
        } else {
            setError("Invalid Employee ID or Password. Please try again.");
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <div className="login-header">
                    <img src={logo} alt="IOCL Logo" />
                    <h1>IOCL</h1>
                    <p>Asset Management</p>
                </div>

                {error && (
                    <div className="login-error-banner">
                        <span className="error-icon">⚠️</span>
                        <span className="error-text">{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>Employee ID</label>
                        <input
                            type="number"
                            name="adminId"
                            placeholder="Enter Employee ID"
                            value={formData.adminId}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="input-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <button type="submit">
                        Login
                    </button>
                </form>

                <div className="forgot-password">
                    Forgot Password?
                </div>
            </div>
        </div>
    );
}

export default AdminLogin;