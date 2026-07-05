import React, { useState, useEffect, useMemo } from "react";
import Navbar from "./Navbar";
import "./Inventory.css";
import {
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";

function Inventory({
    assets,
    setAssets,
    setPage,
    setIsLoggedin,
    selectedCategory
}) {
    useEffect(() => {
        document.title = "Inventory | Asset Management";
    }, []);

    const [searchCategory, setSearchCategory] = useState(selectedCategory || "");
    const [selectedPO, setSelectedPO] = useState("");
    const [activeTab, setActiveTab] = useState("assets");
    const [searchPOTerm, setSearchPOTerm] = useState("");
    const [selectedPODetails, setSelectedPODetails] = useState(null);
    const [editingAsset, setEditingAsset] = useState(null);
    const [selectedAssetIds, setSelectedAssetIds] = useState([]);

    // Clear selection when filters or tabs change to prevent bulk operations on hidden assets
    useEffect(() => {
        setSelectedAssetIds([]);
    }, [activeTab, searchCategory, selectedPO]);

    // BULK DELETE ASSETS (SOFT DELETE)
    const handleBulkDelete = async () => {
        if (selectedAssetIds.length === 0) return;

        if (window.confirm(`Are you sure you want to delete the ${selectedAssetIds.length} selected asset(s)?`)) {
            try {
                const response = await fetch("http://localhost:5000/api/assets/bulk-delete", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ ids: selectedAssetIds })
                });

                if (response.ok) {
                    // Update status to Condem in local state
                    const updatedAssets = assets.map((asset) =>
                        selectedAssetIds.includes(asset._id) ? { ...asset, status: "Condem" } : asset
                    );
                    setAssets(updatedAssets);
                    setSelectedAssetIds([]);
                } else {
                    alert("Failed to delete assets in bulk.");
                }
            } catch (error) {
                console.log(error);
                alert("An error occurred during bulk deletion.");
            }
        }
    };

    // BULK DELETE ALL ASSETS IN CURRENT PO
    const handleBulkDeleteAllInPO = async () => {
        if (!activePODetail) return;

        const activePOAssets = activePODetail.items.filter(
            (item) => (item.status || "Active") === "Active"
        );

        if (activePOAssets.length === 0) {
            alert(`There are no active assets to delete in this purchase order.`);
            return;
        }

        if (window.confirm(`Are you sure you want to delete all ${activePOAssets.length} active asset(s) in PO ${activePODetail.po_no}?`)) {
            const idsToDelete = activePOAssets.map(item => item._id);
            try {
                const response = await fetch("http://localhost:5000/api/assets/bulk-delete", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ ids: idsToDelete })
                });

                if (response.ok) {
                    const updatedAssets = assets.map((asset) =>
                        idsToDelete.includes(asset._id) ? { ...asset, status: "Condem" } : asset
                    );
                    setAssets(updatedAssets);
                } else {
                    alert("Failed to delete assets.");
                }
            } catch (error) {
                console.log(error);
                alert("An error occurred during deletion.");
            }
        }
    };

    // BULK DELETE ALL ASSETS OF A SPECIFIC CATEGORY IN CURRENT PO
    const handleBulkDeleteByCategory = async (categoryName) => {
        if (!activePODetail) return;

        const activeCategoryAssets = activePODetail.items.filter(
            (item) => item.category === categoryName && (item.status || "Active") === "Active"
        );

        if (activeCategoryAssets.length === 0) {
            alert(`There are no active ${categoryName} assets to delete in this purchase order.`);
            return;
        }

        if (window.confirm(`Are you sure you want to delete all ${activeCategoryAssets.length} active ${categoryName} asset(s) in PO ${activePODetail.po_no}?`)) {
            const idsToDelete = activeCategoryAssets.map(item => item._id);
            try {
                const response = await fetch("http://localhost:5000/api/assets/bulk-delete", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ ids: idsToDelete })
                });

                if (response.ok) {
                    const updatedAssets = assets.map((asset) =>
                        idsToDelete.includes(asset._id) ? { ...asset, status: "Condem" } : asset
                    );
                    setAssets(updatedAssets);
                } else {
                    alert("Failed to delete assets.");
                }
            } catch (error) {
                console.log(error);
                alert("An error occurred during deletion.");
            }
        }
    };

    // UPDATE ASSET (PUT)
    const updateAsset = async (id, updatedFields) => {
        try {
            const response = await fetch(`http://localhost:5000/api/assets/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedFields)
            });
            const data = await response.json();

            // Merge updated data back into assets state
            const updatedAssets = assets.map((asset) =>
                asset._id === id ? data : asset
            );
            setAssets(updatedAssets);
        } catch (error) {
            console.log(error);
        }
    };

    // FILTER ASSETS FOR ASSETS TAB (Only show Active assets)
    const filteredAssets = assets.filter((asset) => {
        const matchesStatus = (asset.status || "Active") === "Active";

        const matchesCategory =
            searchCategory === "" ||
            asset.category?.toLowerCase() === searchCategory.toLowerCase();

        const matchesPO =
            selectedPO === "" ||
            asset.po_no === selectedPO;

        return matchesStatus && matchesCategory && matchesPO;
    });

    // CONDEMNED ASSETS LIST
    const condemnedAssets = useMemo(() => {
        return assets.filter((asset) => (asset.status || "Active") === "Condem");
    }, [assets]);

    // PO CHART DATA
    const poData = [];
    filteredAssets.forEach((asset) => {
        const existing = poData.find((item) => item.name === asset.po_no);
        if (existing) {
            existing.count += 1;
        } else {
            poData.push({
                name: asset.po_no,
                count: 1
            });
        }
    });

    // CLIENT-SIDE PO AGGREGATION (Contains all assets: Active + Condem)
    const purchaseOrders = useMemo(() => {
        const poMap = {};
        assets.forEach((asset) => {
            const poNo = asset.po_no || "N/A";
            if (!poMap[poNo]) {
                poMap[poNo] = {
                    po_no: poNo,
                    purchase_date: asset.purchase_date,
                    items: [],
                    total_items: 0,
                    total_cost: 0,
                    locations: new Set()
                };
            }
            poMap[poNo].items.push(asset);
            poMap[poNo].total_items += 1;
            poMap[poNo].total_cost += Number(asset.purchase_cost || 0);
            if (asset.location_id) {
                poMap[poNo].locations.add(asset.location_id);
            }
        });

        return Object.values(poMap).map((po) => ({
            ...po,
            locations: Array.from(po.locations)
        }));
    }, [assets]);

    // FILTER PO LIST BY SEARCH TERM
    const filteredPOs = useMemo(() => {
        return purchaseOrders.filter((po) => {
            const matchesSearch = po.po_no.toLowerCase().includes(searchPOTerm.toLowerCase());
            return matchesSearch;
        });
    }, [purchaseOrders, searchPOTerm]);

    // ACTIVE SELECTED PO DETAILS
    const activePODetail = useMemo(() => {
        if (!selectedPODetails) return null;
        return purchaseOrders.find((po) => po.po_no === selectedPODetails) || null;
    }, [purchaseOrders, selectedPODetails]);

    // CATEGORY DISTRIBUTION WITHIN SELECTED PO
    const categoryDistribution = useMemo(() => {
        if (!activePODetail) return [];
        const counts = {};
        activePODetail.items.forEach((item) => {
            const cat = item.category || "Unassigned";
            counts[cat] = (counts[cat] || 0) + 1;
        });
        const total = activePODetail.total_items;
        return Object.entries(counts).map(([name, count]) => ({
            name,
            count,
            percentage: total > 0 ? (count / total) * 100 : 0
        }));
    }, [activePODetail]);

    // SYNC SELECTED PO STATE IF ITS ASSETS ARE FULLY DELETED
    useEffect(() => {
        if (selectedPODetails && !purchaseOrders.some((po) => po.po_no === selectedPODetails)) {
            setSelectedPODetails(null);
        }
    }, [purchaseOrders, selectedPODetails]);

    return (
        <div>
            <Navbar
                page="inventory"
                setPage={setPage}
                setIsLoggedin={setIsLoggedin}
            />

            <div className="inventory-container">
                <h2>Inventory Management</h2>

                {/* TABS SWITCHER */}
                <div className="tabs-container">
                    <button
                        className={`tab-btn ${activeTab === "assets" ? "active" : ""}`}
                        onClick={() => setActiveTab("assets")}
                    >
                        Asset Inventory
                    </button>
                    <button
                        className={`tab-btn ${activeTab === "pos" ? "active" : ""}`}
                        onClick={() => {
                            setActiveTab("pos");
                            setSelectedPODetails(null);
                        }}
                    >
                        Purchase Orders
                    </button>
                    <button
                        className={`tab-btn ${activeTab === "condemned" ? "active" : ""}`}
                        onClick={() => {
                            setActiveTab("condemned");
                            setSelectedPODetails(null);
                        }}
                    >
                        Condemned Assets
                    </button>
                </div>

                {/* ASSET INVENTORY TAB */}
                {activeTab === "assets" && (
                    <>
                        {/* FILTER */}
                        <div className="search-container">
                            <select
                                value={searchCategory}
                                onChange={(e) => {
                                    setSearchCategory(e.target.value);
                                    setSelectedPO("");
                                }}
                            >
                                <option value="">All Categories</option>
                                <option value="PC">PC</option>
                                <option value="Printer">Printer</option>
                                <option value="Keyboard">Keyboard</option>
                                <option value="Mouse">Mouse</option>
                                <option value="Laptop">Laptop</option>
                                <option value="Monitor">Monitor</option>
                                <option value="Router">Router</option>
                            </select>
                        </div>

                        {/* GRAPH */}
                        {searchCategory !== "" && (
                            <div className="charts-grid">
                                <div className="chart-card">
                                    <h3>PO-wise Asset Distribution</h3>
                                    <ResponsiveContainer width="100%" height={400}>
                                        <BarChart
                                            data={poData}
                                            margin={{
                                                top: 20,
                                                right: 20,
                                                left: 10,
                                                bottom: 70
                                            }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis
                                                dataKey="name"
                                                interval={0}
                                                angle={-15}
                                                textAnchor="end"
                                                height={80}
                                            />
                                            <YAxis />
                                            <Tooltip />
                                            <Bar
                                                dataKey="count"
                                                fill="#ff6b00"
                                                radius={[8, 8, 0, 0]}
                                                onClick={(data) => setSelectedPO(data.name)}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                        {/* PO FILTER HEADER */}
                        {selectedPO && (
                            <div className="po-filter-banner">
                                Showing Assets From PO: {selectedPO}
                                <button
                                    className="clear-po-filter-btn"
                                    onClick={() => setSelectedPO("")}
                                >
                                    Clear Filter
                                </button>
                            </div>
                        )}

                        {/* ASSET CARDS */}
                        <div className="asset-list">
                            <div className="asset-list-header">
                                <h2>Asset Details</h2>
                                {filteredAssets.length > 0 && (
                                    <div className="inventory-actions-bar">
                                        <label className="select-all-label">
                                            <input
                                                type="checkbox"
                                                className="header-checkbox"
                                                checked={filteredAssets.length > 0 && filteredAssets.every(asset => selectedAssetIds.includes(asset._id))}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        const newSelections = [...selectedAssetIds];
                                                        filteredAssets.forEach(asset => {
                                                            if (!newSelections.includes(asset._id)) {
                                                                newSelections.push(asset._id);
                                                            }
                                                        });
                                                        setSelectedAssetIds(newSelections);
                                                    } else {
                                                        const filteredIds = filteredAssets.map(asset => asset._id);
                                                        setSelectedAssetIds(selectedAssetIds.filter(id => !filteredIds.includes(id)));
                                                    }
                                                }}
                                            />
                                            <span>Select All</span>
                                        </label>
                                        
                                        {selectedAssetIds.length > 0 && (
                                            <button
                                                type="button"
                                                className="bulk-delete-btn"
                                                onClick={handleBulkDelete}
                                            >
                                                Delete Selected ({selectedAssetIds.length})
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="asset-grid">
                                {filteredAssets.map((asset, index) => (
                                    <div className="asset-card" key={index}>
                                        <div className="asset-card-header-row">
                                            <h3>{asset.category}</h3>
                                            <input
                                                type="checkbox"
                                                className="asset-checkbox"
                                                checked={selectedAssetIds.includes(asset._id)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedAssetIds([...selectedAssetIds, asset._id]);
                                                    } else {
                                                        setSelectedAssetIds(selectedAssetIds.filter(id => id !== asset._id));
                                                    }
                                                }}
                                            />
                                        </div>
                                        <p>
                                            <strong>Asset Tag:</strong> {asset.asset_tag}
                                        </p>
                                        <p>
                                            <strong>PO Number:</strong>{" "}
                                            <span
                                                className="po-badge"
                                                onClick={() => {
                                                    setActiveTab("pos");
                                                    setSelectedPODetails(asset.po_no);
                                                }}
                                            >
                                                {asset.po_no}
                                            </span>
                                        </p>
                                        <p>
                                            <strong>Status:</strong>{" "}
                                            <span className={`status-badge-inline ${(asset.status || "Active") === "Condem" ? "condem" : "active"}`}>
                                                 {asset.status || "Active"}
                                             </span>
                                        </p>
                                        <p>
                                            <strong>Manufacturer:</strong> {asset.manufacturer}
                                        </p>
                                        <p>
                                            <strong>Model Number:</strong> {asset.model_number}
                                        </p>
                                        <p>
                                            <strong>Serial Number:</strong> {asset.serial_number}
                                        </p>
                                        <p>
                                            <strong>Location:</strong> {asset.location_id}
                                        </p>
                                        <p>
                                            <strong>Purchase Date:</strong>{" "}
                                            {asset.purchase_date?.substring(0, 10)}
                                        </p>
                                        <p>
                                            <strong>Purchase Cost:</strong> ₹{asset.purchase_cost}
                                        </p>
                                        
                                        <button
                                            className="edit-btn"
                                            onClick={() => setEditingAsset(asset)}
                                        >
                                            Edit Asset
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {/* PURCHASE ORDERS TAB */}
                {activeTab === "pos" && (
                    <>
                        {activePODetail ? (
                            /* PO DETAILS VIEW */
                            <div className="po-details-section">
                                <div className="details-header">
                                    <button
                                        className="back-btn"
                                        onClick={() => setSelectedPODetails(null)}
                                    >
                                        &larr; Back to PO List
                                    </button>
                                    <h2>Purchase Order: {activePODetail.po_no}</h2>
                                    {activePODetail.items.some(item => (item.status || "Active") === "Active") && (
                                        <button
                                            type="button"
                                            className="bulk-delete-btn po-delete-all-btn"
                                            onClick={handleBulkDeleteAllInPO}
                                        >
                                            Delete All Assets in PO
                                        </button>
                                    )}
                                </div>

                                <div className="po-summary-dashboard">
                                    <div className="po-summary-card">
                                        <span className="po-summary-label">PO Number</span>
                                        <span className="po-summary-val">{activePODetail.po_no}</span>
                                    </div>
                                    <div className="po-summary-card">
                                        <span className="po-summary-label">Purchase Date</span>
                                        <span className="po-summary-val highlight-green">
                                            {activePODetail.purchase_date?.substring(0, 10) || "N/A"}
                                        </span>
                                    </div>
                                    <div className="po-summary-card">
                                        <span className="po-summary-label">Total Items</span>
                                        <span className="po-summary-val highlighted">{activePODetail.total_items}</span>
                                    </div>
                                    <div className="po-summary-card">
                                        <span className="po-summary-label">Total Cost</span>
                                        <span className="po-summary-val highlight-green">
                                            ₹{activePODetail.total_cost.toLocaleString("en-IN")}
                                        </span>
                                    </div>
                                </div>

                                <div className="po-details-grid">
                                    <div className="po-breakdown-card">
                                        <h3>Category Distribution</h3>
                                        <div className="category-distribution-list">
                                            {categoryDistribution.map((dist, idx) => {
                                                const hasActiveAssets = activePODetail.items.some(
                                                    (item) => item.category === dist.name && (item.status || "Active") === "Active"
                                                );
                                                return (
                                                    <div key={idx} className="category-dist-item">
                                                        <div className="dist-label-row">
                                                            <span>{dist.name}</span>
                                                            <div className="dist-value-container">
                                                                <span>{dist.count} ({dist.percentage.toFixed(0)}%)</span>
                                                                {hasActiveAssets && (
                                                                    <button
                                                                        type="button"
                                                                        className="category-delete-link-btn"
                                                                        onClick={() => handleBulkDeleteByCategory(dist.name)}
                                                                        title={`Delete all active ${dist.name} assets in this PO`}
                                                                    >
                                                                        Delete Group
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="dist-bar-bg">
                                                            <div
                                                                className="dist-bar-fill"
                                                                style={{ width: `${dist.percentage}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div className="po-breakdown-card">
                                        <h3>Location Allocation</h3>
                                        <div className="locations-list">
                                            {activePODetail.locations.length > 0 ? (
                                                activePODetail.locations.map((loc, idx) => (
                                                    <span key={idx} className="location-badge-item">
                                                        {loc}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="location-badge-item unassigned">Unassigned</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="itemized-list-container">
                                    <h3>Itemized Asset List</h3>
                                    <div className="table-responsive">
                                        <table className="items-table">
                                            <thead>
                                                <tr>
                                                    <th>Asset Tag</th>
                                                    <th>Category</th>
                                                    <th>Manufacturer</th>
                                                    <th>Model Number</th>
                                                    <th>Serial Number</th>
                                                    <th>Location</th>
                                                    <th>Purchase Cost</th>
                                                    <th>Status</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {activePODetail.items.map((item, idx) => (
                                                    <tr key={idx}>
                                                        <td>
                                                            <span className="asset-tag-badge">{item.asset_tag}</span>
                                                        </td>
                                                        <td>{item.category}</td>
                                                        <td>{item.manufacturer || "N/A"}</td>
                                                        <td>{item.model_number || "N/A"}</td>
                                                        <td>{item.serial_number || "N/A"}</td>
                                                        <td>{item.location_id || "N/A"}</td>
                                                        <td>₹{Number(item.purchase_cost || 0).toLocaleString("en-IN")}</td>
                                                        <td>
                                                            <span className={`status-badge-inline ${item.status === "Condem" ? "condem" : "active"}`}>
                                                                {item.status || "Active"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <button
                                                                className="view-details-btn edit-inline-btn"
                                                                onClick={() => setEditingAsset(item)}
                                                            >
                                                                Edit
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* PO LIST VIEW */
                            <div className="pos-section">
                                <div className="pos-header">
                                    <h3>Purchase Orders Summary</h3>
                                    <input
                                        type="text"
                                        className="po-search-input"
                                        placeholder="Search PO Number..."
                                        value={searchPOTerm}
                                        onChange={(e) => setSearchPOTerm(e.target.value)}
                                    />
                                </div>

                                <div className="table-responsive">
                                    <table className="pos-table">
                                        <thead>
                                            <tr>
                                                <th>PO Number</th>
                                                <th>Purchase Date</th>
                                                <th>Total Items</th>
                                                <th>Total Value</th>
                                                <th>Primary Locations</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredPOs.length > 0 ? (
                                                filteredPOs.map((po, idx) => (
                                                    <tr key={idx}>
                                                        <td>
                                                            <span
                                                                className="po-link"
                                                                onClick={() => setSelectedPODetails(po.po_no)}
                                                            >
                                                                {po.po_no}
                                                            </span>
                                                        </td>
                                                        <td>{po.purchase_date?.substring(0, 10) || "N/A"}</td>
                                                        <td>{po.total_items}</td>
                                                        <td>₹{po.total_cost.toLocaleString("en-IN")}</td>
                                                        <td className="truncate-cell">
                                                            {po.locations.join(", ") || "N/A"}
                                                        </td>
                                                        <td>
                                                            <button
                                                                className="view-details-btn"
                                                                onClick={() => setSelectedPODetails(po.po_no)}
                                                            >
                                                                View Details
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="6" className="no-data">
                                                        No purchase orders found.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* CONDEMNED ASSETS TAB */}
                {activeTab === "condemned" && (
                    <div className="pos-section">
                        <div className="pos-header">
                            <h3>Condemned Assets Summary</h3>
                        </div>

                        <div className="table-responsive">
                            <table className="pos-table">
                                <thead>
                                    <tr>
                                        <th>Asset Tag</th>
                                        <th>Category</th>
                                        <th>Manufacturer</th>
                                        <th>Model Number</th>
                                        <th>Serial Number</th>
                                        <th>PO Number</th>
                                        <th>Location</th>
                                        <th>Purchase Cost</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {condemnedAssets.length > 0 ? (
                                        condemnedAssets.map((asset, idx) => (
                                            <tr key={idx}>
                                                <td><span className="asset-tag-badge">{asset.asset_tag}</span></td>
                                                <td>{asset.category}</td>
                                                <td>{asset.manufacturer || "N/A"}</td>
                                                <td>{asset.model_number || "N/A"}</td>
                                                <td>{asset.serial_number || "N/A"}</td>
                                                <td>{asset.po_no}</td>
                                                <td>{asset.location_id || "N/A"}</td>
                                                <td>₹{Number(asset.purchase_cost || 0).toLocaleString("en-IN")}</td>
                                                <td>
                                                    <span className="status-badge-inline condem">
                                                        Condem
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="action-buttons-cell">
                                                        <button
                                                            className="view-details-btn inline-edit-btn"
                                                            onClick={() => setEditingAsset(asset)}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            className="view-details-btn inline-restore-btn"
                                                            onClick={() => updateAsset(asset._id, { status: "Active" })}
                                                        >
                                                            Restore
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="9" className="no-data">
                                                No condemned assets found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* EDIT ASSET MODAL */}
            {editingAsset && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Edit Asset: {editingAsset.asset_tag}</h3>
                            <button className="modal-close-btn" onClick={() => setEditingAsset(null)}>
                                &times;
                            </button>
                        </div>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.target);
                            const updatedFields = {
                                manufacturer: formData.get("manufacturer"),
                                model_number: formData.get("model_number"),
                                serial_number: formData.get("serial_number"),
                                location_id: formData.get("location_id"),
                                purchase_cost: Number(formData.get("purchase_cost")),
                                status: formData.get("status")
                            };
                            updateAsset(editingAsset._id, updatedFields);
                            setEditingAsset(null);
                        }}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Manufacturer</label>
                                    <input
                                        type="text"
                                        name="manufacturer"
                                        defaultValue={editingAsset.manufacturer || ""}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Model Number</label>
                                    <input
                                        type="text"
                                        name="model_number"
                                        defaultValue={editingAsset.model_number || ""}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Serial Number</label>
                                    <input
                                        type="text"
                                        name="serial_number"
                                        defaultValue={editingAsset.serial_number || ""}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Location</label>
                                    <input
                                        type="text"
                                        name="location_id"
                                        defaultValue={editingAsset.location_id || ""}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Purchase Cost (₹)</label>
                                    <input
                                        type="number"
                                        name="purchase_cost"
                                        defaultValue={editingAsset.purchase_cost || ""}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Status</label>
                                    <select name="status" defaultValue={editingAsset.status || "Active"}>
                                        <option value="Active">Active</option>
                                        <option value="Condem">Condem</option>
                                    </select>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="modal-btn cancel" onClick={() => setEditingAsset(null)}>
                                    Cancel
                                </button>
                                <button type="submit" className="modal-btn save">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Inventory;