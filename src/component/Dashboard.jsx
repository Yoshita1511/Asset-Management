import React, { useState, useEffect, useMemo } from "react";
import Navbar from "./Navbar";
import "./Dashboard.css";
import {
    Monitor,
    Printer,
    Laptop,
    Router as RouterIcon,
    Keyboard,
    Mouse,
    Package,
    AlertCircle,
    MessageSquare,
    CheckCircle
} from "lucide-react";
import {
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Cell
} from "recharts";

const categories = [
    { name: "PC", icon: <Monitor size={35} /> },
    { name: "Printer", icon: <Printer size={35} /> },
    { name: "Laptop", icon: <Laptop size={35} /> },
    { name: "Router", icon: <RouterIcon size={35} /> },
    { name: "Keyboard", icon: <Keyboard size={35} /> },
    { name: "Mouse", icon: <Mouse size={35} /> },
    { name: "Monitor", icon: <Monitor size={35} /> }
];

function Dashboard({
    assets,
    setPage,
    setIsLoggedin,
    setSelectedCategory
}) {
    const [complaints, setComplaints] = useState([]);

    useEffect(() => {
        document.title = "Dashboard | Asset Management";
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/complaints");
            const data = await response.json();
            setComplaints(data);
        } catch (error) {
            console.error("Error fetching complaints:", error);
        }
    };

    // KPI Summary Calculations
    const totalAssets = assets.length;
    const activeAssets = assets.filter(a => (a.status || "Active") === "Active").length;
    const condemnedAssets = assets.filter(a => a.status === "Condem").length;
    const pendingComplaints = complaints.filter(c => c.status === "Pending").length;

    // Chart 1: Category Data
    const categoryChartData = useMemo(() => {
        return categories.map(cat => {
            const count = assets.filter(
                a => a.category?.toLowerCase() === cat.name.toLowerCase()
            ).length;
            return { name: cat.name, count };
        });
    }, [assets]);

    // Chart 2: Urgency Data
    const urgencyChartData = useMemo(() => {
        const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
        complaints.forEach(c => {
            if (counts[c.urgency] !== undefined) {
                counts[c.urgency] += 1;
            }
        });
        return [
            { name: "Low", count: counts.Low, fill: "#16a34a" },
            { name: "Medium", count: counts.Medium, fill: "#2563eb" },
            { name: "High", count: counts.High, fill: "#ea580c" },
            { name: "Critical", count: counts.Critical, fill: "#dc2626" }
        ];
    }, [complaints]);

    // Recent Tickets Summary (latest 3)
    const recentTickets = useMemo(() => {
        return complaints.slice(0, 3);
    }, [complaints]);

    return (
        <div>
            <Navbar
                page="dashboard"
                setPage={setPage}
                setIsLoggedin={setIsLoggedin}
            />

            <div className="dashboard-container">
                {/* HEADER */}
                <div className="dashboard-header">
                    <div className="header-info">
                        <h1>IOCL Asset Management Dashboard</h1>
                        <p>Real-time asset telemetry, procurement counts, and ticket specifications.</p>
                    </div>
                    <div className="header-actions">
                        <div className="user-profile-badge">
                            <span className="user-avatar">Y</span>
                            <div className="user-details">
                                <span className="user-name">Yoshita</span>
                                <span className="user-role">Admin (ID: 1234)</span>
                            </div>
                        </div>
                        <button
                            className="add-asset-btn"
                            onClick={() => setPage("addAsset")}
                        >
                            + Add PO
                        </button>
                    </div>
                </div>

                {/* KPI STATS */}
                <div className="stats-grid">
                    <div className="stats-card total">
                        <div className="stats-card-content">
                            <h2>{totalAssets}</h2>
                            <p>Total Assets</p>
                        </div>
                        <Package size={48} className="stats-card-icon" />
                    </div>

                    <div className="stats-card available">
                        <div className="stats-card-content">
                            <h2>{activeAssets}</h2>
                            <p>Active Assets</p>
                        </div>
                        <CheckCircle size={48} className="stats-card-icon" />
                    </div>

                    <div className="stats-card repair">
                        <div className="stats-card-content">
                            <h2>{condemnedAssets}</h2>
                            <p>Condemned Assets</p>
                        </div>
                        <AlertCircle size={48} className="stats-card-icon" />
                    </div>

                    <div className="stats-card inuse">
                        <div className="stats-card-content">
                            <h2>{pendingComplaints}</h2>
                            <p>Pending Tickets</p>
                        </div>
                        <MessageSquare size={48} className="stats-card-icon" />
                    </div>
                </div>

                {/* CHARTS SECTION */}
                <div className="dashboard-charts-grid">
                    <div className="dashboard-chart-card">
                        <h3>Asset Stock by Category</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fill: '#4b5563', fontSize: 12 }} />
                                <YAxis tick={{ fill: '#4b5563', fontSize: 12 }} />
                                <Tooltip cursor={{ fill: 'rgba(0, 0, 0, 0.03)' }} />
                                <Bar dataKey="count" fill="#ff6b00" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="dashboard-chart-card">
                        <h3>Complaint Urgency Breakdown</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={urgencyChartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fill: '#4b5563', fontSize: 12 }} />
                                <YAxis tick={{ fill: '#4b5563', fontSize: 12 }} />
                                <Tooltip cursor={{ fill: 'rgba(0, 0, 0, 0.03)' }} />
                                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                                    {urgencyChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* MIDDLE ROW: CATEGORIES & RECENT TICKETS */}
                <div className="dashboard-middle-grid">
                    {/* CATEGORIES GRID */}
                    <div className="categories-section">
                        <div className="section-title">
                            <h2>Asset Categories</h2>
                        </div>
                        <div className="category-grid">
                            {categories.map((category, index) => {
                                const count = assets.filter(
                                    asset => asset.category?.toLowerCase() === category.name.toLowerCase()
                                ).length;

                                return (
                                    <div
                                        className="category-card"
                                        key={index}
                                        onClick={() => {
                                            setSelectedCategory(category.name);
                                            setPage("inventory");
                                        }}
                                    >
                                        <div className="category-icon">{category.icon}</div>
                                        <h3>{category.name}</h3>
                                        <p>{count} Assets</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* RECENT COMPLAINTS TABLE */}
                    <div className="recent-tickets-section">
                        <div className="section-title">
                            <h2>Recent Logged Tickets</h2>
                        </div>
                        <div className="recent-tickets-card">
                            {recentTickets.length > 0 ? (
                                <div className="recent-tickets-list">
                                    {recentTickets.map(ticket => (
                                        <div 
                                            className="recent-ticket-item" 
                                            key={ticket._id}
                                            onClick={() => setPage("complaints")}
                                        >
                                            <div className="ticket-info">
                                                <span className="ticket-id">{ticket.ticket_id}</span>
                                                <span className="ticket-device-name">{ticket.device}</span>
                                            </div>
                                            <div className="ticket-status-row">
                                                <span className={`ticket-status-badge ${ticket.status.toLowerCase().replace(" ", "-")}`}>
                                                    {ticket.status}
                                                </span>
                                                <span className={`ticket-urgency-badge ${ticket.urgency.toLowerCase()}`}>
                                                    {ticket.urgency}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="no-recent-tickets">
                                    <CheckCircle size={36} className="clean-icon" />
                                    <p>No complaints reported. All systems functional.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* QUICK ACTIONS */}
                <div className="section-title">
                    <h2>Quick Actions</h2>
                </div>
                <div className="quick-actions">
                    <div
                        className="action-card"
                        onClick={() => setPage("addAsset")}
                    >
                        <Package size={40} />
                        <h3>Add Purchase Order</h3>
                        <p>Procure new hardware batches</p>
                    </div>

                    <div
                        className="action-card"
                        onClick={() => setPage("inventory")}
                    >
                        <Monitor size={40} />
                        <h3>View Inventory</h3>
                        <p>Analyze and manage hardware stock</p>
                    </div>

                    <div
                        className="action-card"
                        onClick={() => setPage("complaints")}
                    >
                        <MessageSquare size={40} />
                        <h3>Complaints Desk</h3>
                        <p>Review and resolve logged tickets</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;