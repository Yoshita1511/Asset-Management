import React, { useState, useEffect } from "react";
import Navbar from "./Navbar";
import "./Complaints.css";
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    Plus,
    Search,
    MapPin,
    Smartphone,
    AlertCircle,
    Calendar,
    X,
    MessageSquare
} from "lucide-react";

function Complaints({ setPage, setIsLoggedin }) {
    const [complaints, setComplaints] = useState([]);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [showFileModal, setShowFileModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    
    // Form state
    const [newLocation, setNewLocation] = useState("");
    const [newDevice, setNewDevice] = useState("");
    const [newProblem, setNewProblem] = useState("");
    const [newUrgency, setNewUrgency] = useState("Medium");

    useEffect(() => {
        document.title = "Complaints | Asset Management";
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

    const handleFileComplaint = async (e) => {
        e.preventDefault();
        if (!newLocation.trim() || !newDevice.trim() || !newProblem.trim()) {
            alert("Please fill in all required fields.");
            return;
        }

        const complaintData = {
            location: newLocation.trim(),
            device: newDevice.trim(),
            problem: newProblem.trim(),
            urgency: newUrgency,
            status: "Pending"
        };

        try {
            const response = await fetch("http://localhost:5000/api/complaints", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(complaintData)
            });

            if (response.ok) {
                const saved = await response.json();
                setComplaints([saved, ...complaints]);
                setShowFileModal(false);
                setNewLocation("");
                setNewDevice("");
                setNewProblem("");
                setNewUrgency("Medium");
            } else {
                alert("Failed to submit complaint.");
            }
        } catch (error) {
            console.error("Error submitting complaint:", error);
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            const response = await fetch(`http://localhost:5000/api/complaints/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                const updated = await response.json();
                setComplaints(complaints.map(c => c._id === id ? updated : c));
                if (selectedComplaint && selectedComplaint._id === id) {
                    setSelectedComplaint(updated);
                }
            } else {
                alert("Failed to update status.");
            }
        } catch (error) {
            console.error("Error updating complaint status:", error);
        }
    };

    const filteredComplaints = complaints.filter(c => {
        const matchesStatus = statusFilter === "All" || c.status === statusFilter;
        const searchString = `${c.ticket_id || ""} ${c.device} ${c.location} ${c.problem}`.toLowerCase();
        const matchesSearch = searchString.includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const getUrgencyStyles = (urgency) => {
        switch (urgency) {
            case "Critical":
                return { bg: "#fef2f2", color: "#dc2626", border: "#fecaca" };
            case "High":
                return { bg: "#fff7ed", color: "#ea580c", border: "#ffedd5" };
            case "Medium":
                return { bg: "#eff6ff", color: "#2563eb", border: "#dbeafe" };
            case "Low":
                return { bg: "#f0fdf4", color: "#16a34a", border: "#dcfce7" };
            default:
                return { bg: "#f3f4f6", color: "#4b5563", border: "#e5e7eb" };
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "Resolved":
                return <CheckCircle2 size={16} className="status-icon resolved" />;
            case "In Progress":
                return <Clock size={16} className="status-icon in-progress" />;
            default:
                return <AlertTriangle size={16} className="status-icon pending" />;
        }
    };

    return (
        <div className="complaints-page-wrapper">
            <Navbar page="complaints" setPage={setPage} setIsLoggedin={setIsLoggedin} />

            <div className="complaints-container">
                <div className="complaints-header">
                    <div>
                        <h1>Complaints Desk</h1>
                        <p>Track, resolve, and log hardware and system complaints.</p>
                    </div>
                    <button className="btn-file-complaint" onClick={() => setShowFileModal(true)}>
                        <Plus size={18} />
                        <span>File Complaint</span>
                    </button>
                </div>

                <div className="complaints-controls">
                    <div className="search-box">
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search location, device, or problem..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="filter-buttons">
                        {["All", "Pending", "In Progress", "Resolved"].map(status => (
                            <button
                                key={status}
                                className={`filter-btn ${statusFilter === status ? "active" : ""}`}
                                onClick={() => setStatusFilter(status)}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="complaints-grid">
                    <div className="complaints-list-panel">
                        <h2>Logged Tickets ({filteredComplaints.length})</h2>
                        <div className="tickets-scroll-area">
                            {filteredComplaints.length > 0 ? (
                                filteredComplaints.map(complaint => {
                                    const uStyles = getUrgencyStyles(complaint.urgency);
                                    return (
                                        <div
                                            key={complaint._id}
                                            className={`ticket-card ${selectedComplaint && selectedComplaint._id === complaint._id ? "selected" : ""}`}
                                            onClick={() => {
                                                setSelectedComplaint(complaint);
                                                window.scrollTo({ top: 0, behavior: "smooth" });
                                            }}
                                        >
                                            <div className="ticket-card-header">
                                                <span className="ticket-device">
                                                    <span className="ticket-id-badge">{complaint.ticket_id}</span> {complaint.device}
                                                </span>
                                                <span
                                                    className="urgency-badge"
                                                    style={{
                                                        backgroundColor: uStyles.bg,
                                                        color: uStyles.color,
                                                        borderColor: uStyles.border
                                                    }}
                                                >
                                                    {complaint.urgency}
                                                </span>
                                            </div>
                                            <p className="ticket-problem-preview">{complaint.problem}</p>
                                            
                                            <div className="ticket-card-footer">
                                                <div className="ticket-meta-item">
                                                    <MapPin size={14} />
                                                    <span>{complaint.location}</span>
                                                </div>
                                                <div className="ticket-status-control" onClick={e => e.stopPropagation()}>
                                                    {getStatusIcon(complaint.status)}
                                                    <select
                                                        value={complaint.status}
                                                        onChange={(e) => handleStatusChange(complaint._id, e.target.value)}
                                                        className={`status-dropdown ${complaint.status.toLowerCase().replace(" ", "-")}`}
                                                    >
                                                        <option value="Pending">Pending</option>
                                                        <option value="In Progress">In Progress</option>
                                                        <option value="Resolved">Resolved</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="no-tickets">
                                    <MessageSquare size={40} />
                                    <p>No complaints found matching selection.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="complaints-details-panel">
                        {selectedComplaint ? (
                            <div className="details-card animate-fadeIn">
                                <div className="details-header-row">
                                    <h2>Ticket Specification: {selectedComplaint.ticket_id}</h2>
                                    <button className="close-details-btn" onClick={() => setSelectedComplaint(null)}>
                                        <X size={26} />
                                    </button>
                                </div>

                                <div className="details-body">
                                    <div className="detail-item">
                                        <label>Device Name / Tag</label>
                                        <div className="detail-val icon-val">
                                            <Smartphone size={18} className="blue-icon" />
                                            <span>{selectedComplaint.device}</span>
                                        </div>
                                    </div>

                                    <div className="detail-item">
                                        <label>Reported Location</label>
                                        <div className="detail-val icon-val">
                                            <MapPin size={18} className="orange-icon" />
                                            <span>{selectedComplaint.location}</span>
                                        </div>
                                    </div>

                                    <div className="detail-grid-row">
                                        <div className="detail-item">
                                            <label>Fix Urgency</label>
                                            <span
                                                className="urgency-badge large"
                                                style={{
                                                    backgroundColor: getUrgencyStyles(selectedComplaint.urgency).bg,
                                                    color: getUrgencyStyles(selectedComplaint.urgency).color,
                                                    borderColor: getUrgencyStyles(selectedComplaint.urgency).border
                                                }}
                                            >
                                                {selectedComplaint.urgency}
                                            </span>
                                        </div>

                                        <div className="detail-item">
                                            <label>Reported On</label>
                                            <div className="detail-val icon-val compact">
                                                <Calendar size={16} />
                                                <span>{new Date(selectedComplaint.created_at).toLocaleDateString("en-IN", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric"
                                                })}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="detail-item">
                                        <label>Issue Description</label>
                                        <div className="problem-description-box">
                                            <AlertCircle size={20} className="problem-alert-icon" />
                                            <p>{selectedComplaint.problem}</p>
                                        </div>
                                    </div>

                                    <div className="detail-item">
                                        <label>Change Processing Status</label>
                                        <div className="status-changer-row">
                                            {getStatusIcon(selectedComplaint.status)}
                                            <select
                                                value={selectedComplaint.status}
                                                onChange={(e) => handleStatusChange(selectedComplaint._id, e.target.value)}
                                                className={`status-dropdown large ${selectedComplaint.status.toLowerCase().replace(" ", "-")}`}
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Resolved">Resolved</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="details-placeholder">
                                <AlertCircle size={48} className="placeholder-icon" />
                                <h3>No Ticket Selected</h3>
                                <p>Click on any logged ticket from the list to view its complete specification, urgency details, and manage status.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* FILE COMPLAINT MODAL */}
            {showFileModal && (
                <div className="complaint-modal-overlay">
                    <div className="complaint-modal-content">
                        <div className="complaint-modal-header">
                            <h3>File Ticket / Complaint</h3>
                            <button className="close-modal-btn" onClick={() => setShowFileModal(false)}>
                                <X size={26} />
                            </button>
                        </div>
                        <form onSubmit={handleFileComplaint}>
                            <div className="complaint-modal-body">
                                <div className="form-group">
                                    <label>Location / Department <span className="req">*</span></label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Server Room, HR Dept 2nd Floor"
                                        value={newLocation}
                                        onChange={(e) => setNewLocation(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Device / Hardware Info <span className="req">*</span></label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Printer Canon LBP6030, PC Tag 26PC01"
                                        value={newDevice}
                                        onChange={(e) => setNewDevice(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Fix Urgency</label>
                                    <select
                                        value={newUrgency}
                                        onChange={(e) => setNewUrgency(e.target.value)}
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Describe the Problem <span className="req">*</span></label>
                                    <textarea
                                        placeholder="Provide detailed description of the error or malfunction..."
                                        rows="4"
                                        value={newProblem}
                                        onChange={(e) => setNewProblem(e.target.value)}
                                        required
                                    ></textarea>
                                </div>
                            </div>
                            <div className="complaint-modal-footer">
                                <button type="button" className="btn-modal-cancel" onClick={() => setShowFileModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-modal-submit">
                                    File Complaint
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Complaints;
