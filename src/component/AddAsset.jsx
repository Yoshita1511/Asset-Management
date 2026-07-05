import React, {
    useState,
    useEffect
} from "react";

import Navbar from "./Navbar";

import "./AddAsset.css";

import {
    FileText,
    CheckCircle,
    Plus,
    Trash2,
    Copy,
    Save,
    Package,
    User,
    ArrowRight,
    ArrowLeft,
    AlertCircle,
    Sparkles,
    Calendar,
    ChevronRight,
    Hash,
    MapPin,
    DollarSign,
    Layers,
    Tag,
    X,
    Loader2
} from "lucide-react";

function AddAsset({
    assets,
    setAssets,
    setPage,
    setIsLoggedin
}) {

    const [step, setStep] = useState(1);

    const [poNumber, setPoNumber] = useState("");
    const [purchaseDate, setPurchaseDate] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [quantity, setQuantity] = useState(1);
    
    const [items, setItems] = useState([]);
    
    // Live validation errors
    const [errors, setErrors] = useState({});
    
    // Submission status states
    const [showSummaryModal, setShowSummaryModal] = useState(false);
    const [submitStatus, setSubmitStatus] = useState("idle"); // idle, saving, success, error
    const [submissionProgress, setSubmissionProgress] = useState(0);
    const [currentSubmitIndex, setCurrentSubmitIndex] = useState(0);

    useEffect(() => {

        document.title =
            "Add Assets | Asset Management";

    }, []);

    // CATEGORY PREFIX

    const assetPrefixes = {
        PC: "PC",
        Printer: "PR",
        Keyboard: "KB",
        Mouse: "MS",
        Monitor: "MN",
        Router: "RT",
        Laptop: "LP"
    };

    // GENERATE ASSET TAG

    const generateAssetTag = (
        category,
        index,
        currentItemsList = items
    ) => {

        const prefix =
            assetPrefixes[category];

        const dbFilteredAssets =
            assets.filter(
                (asset) =>
                    asset.category ===
                    category
            );

        // Count how many assets of this category exist in our current frontend items list *before* this index
        const frontendFilteredCount = 
            currentItemsList.filter(
                (item, idx) => 
                    item.category === category && 
                    idx < index
            ).length;

        const count =
            dbFilteredAssets.length +
            frontendFilteredCount +
            1;

        return `26${prefix}${String(
            count
        ).padStart(2, "0")}`;
    };

    // CREATE ITEMS FOR STEP 2

    const createItems = () => {
        if (!poNumber.trim() || !purchaseDate || !selectedCategory || quantity < 1) {
            alert("Please complete all PO information first.");
            return;
        }

        const generatedItems = [];

        for (
            let i = 0;
            i < quantity;
            i++
        ) {

            generatedItems.push({

                category:
                    selectedCategory,

                manufacturer: "",

                model_number: "",

                serial_number: "",

                location_id: "",

                purchase_cost: "",

                asset_tag:
                    generateAssetTag(
                        selectedCategory,
                        i,
                        generatedItems
                    )
            });
        }

        setItems(generatedItems);
        setErrors({});
        setStep(2);
    };

    // HANDLE INDIVIDUAL FIELD CHANGE

    const handleChange = (
        index,
        field,
        value
    ) => {

        const updatedItems =
            [...items];

        updatedItems[index][field] =
            value;

        setItems(updatedItems);
        
        // Remove error for this field if the user typed something valid
        if (errors[index] && errors[index][field]) {
            const updatedErrors = { ...errors };
            delete updatedErrors[index][field];
            if (Object.keys(updatedErrors[index]).length === 0) {
                delete updatedErrors[index];
            }
            setErrors(updatedErrors);
        }
    };

    // BULK ACTIONS HELPERS

    const handleBulkCopy = (type) => {

        if (items.length < 2) return;

        const firstItem = items[0];

        const updatedItems = items.map(
            (item, index) => {

                if (index === 0) {
                    return item;
                }

                let updated = { ...item };

                if (type === "all") {
                    updated.manufacturer = firstItem.manufacturer;
                    updated.model_number = firstItem.model_number;
                    updated.purchase_cost = firstItem.purchase_cost;
                    updated.location_id = firstItem.location_id;
                } else if (type === "specs") {
                    updated.manufacturer = firstItem.manufacturer;
                    updated.model_number = firstItem.model_number;
                } else if (type === "finance") {
                    updated.purchase_cost = firstItem.purchase_cost;
                    updated.location_id = firstItem.location_id;
                }

                return updated;
            }
        );

        setItems(updatedItems);
        
        // Re-validate all copied fields
        setErrors({});
    };

    // ADD MORE ITEMS INDIVIDUALLY IN STEP 2

    const addMoreItems = () => {

        const category = selectedCategory || "PC";
        
        const newItem = {

            category: category,

            manufacturer: "",

            model_number: "",

            serial_number: "",

            location_id: "",

            purchase_cost: "",

            asset_tag:
                generateAssetTag(
                    category,
                    items.length,
                    items
                )
        };

        setItems([
            ...items,
            newItem
        ]);
    };

    // DELETE ITEM CARD FROM STEP 2

    const deleteItem = (index) => {
        const remaining = items.filter((_, idx) => idx !== index);
        
        // Re-generate tags for remaining items to keep them sequential
        const regenerated = remaining.map((item, idx) => ({
            ...item,
            asset_tag: generateAssetTag(item.category, idx, remaining)
        }));
        
        setItems(regenerated);
        
        // Fix error states by shifting or clearing
        setErrors({});
        
        if (regenerated.length === 0) {
            setStep(1);
        }
    };

    // INDIVIDUAL ITEM FIELD VALIDATION

    const getItemErrors = (item, index) => {
        const itemErrors = {};
        
        if (!item.manufacturer || !item.manufacturer.trim()) {
            itemErrors.manufacturer = "Manufacturer required";
        }
        if (!item.model_number || !item.model_number.trim()) {
            itemErrors.model_number = "Model number required";
        }
        
        if (!item.serial_number || !item.serial_number.trim()) {
            itemErrors.serial_number = "Serial number required";
        } else {
            // Check for duplicate serial number in the current form items array
            const duplicateIndex = items.findIndex(
                (el, idx) => 
                    el.serial_number?.trim().toLowerCase() === item.serial_number?.trim().toLowerCase() && 
                    idx !== index
            );
            if (duplicateIndex !== -1) {
                itemErrors.serial_number = `Duplicate of Item ${duplicateIndex + 1}`;
            }
        }
        
        if (!item.location_id || !item.location_id.trim()) {
            itemErrors.location_id = "Location required";
        }
        
        if (!item.purchase_cost) {
            itemErrors.purchase_cost = "Purchase cost required";
        } else if (isNaN(item.purchase_cost) || Number(item.purchase_cost) <= 0) {
            itemErrors.purchase_cost = "Must be a positive number";
        }
        
        return itemErrors;
    };

    // VALIDATE WHOLE FORM

    const checkFormValidity = () => {
        let hasErrors = false;
        const newErrorsList = {};
        
        items.forEach((item, index) => {
            const itemErrors = getItemErrors(item, index);
            if (Object.keys(itemErrors).length > 0) {
                newErrorsList[index] = itemErrors;
                hasErrors = true;
            }
        });
        
        setErrors(newErrorsList);
        return !hasErrors;
    };

    // FORM SUBMISSION TRIGGERS MODAL AND SEQUENTIAL SAVING

    const handlePreSubmitCheck = (e) => {
        e.preventDefault();
        
        if (!poNumber.trim() || !purchaseDate) {
            alert("Please complete PO Number and Date.");
            return;
        }

        if (items.length === 0) {
            alert("No items generated. Please generate at least 1 item.");
            return;
        }

        if (checkFormValidity()) {
            setSubmitStatus("idle");
            setShowSummaryModal(true);
        } else {
            // Scroll to the first error
            const firstErrorIdx = Object.keys(errors)[0] || 0;
            const element = document.getElementById(`item-card-${firstErrorIdx}`);
            if (element) {
                element.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }
    };

    // EXECUTE SEQUENTIAL DB INSERTS

    const executeSaving = async () => {
        setSubmitStatus("saving");
        setSubmissionProgress(0);
        setCurrentSubmitIndex(0);

        try {
            const savedList = [];

            for (
                let i = 0;
                i < items.length;
                i++
            ) {
                const item = items[i];
                setCurrentSubmitIndex(i);

                const assetData = {
                    po_no: poNumber.trim(),
                    purchase_date: purchaseDate,
                    category: item.category,
                    manufacturer: item.manufacturer.trim(),
                    model_number: item.model_number.trim(),
                    serial_number: item.serial_number.trim(),
                    location_id: item.location_id.trim(),
                    purchase_cost: Number(item.purchase_cost),
                    asset_tag: item.asset_tag
                };

                const response =
                    await fetch(
                        "http://localhost:5000/api/assets",
                        {
                            method:
                                "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify(
                                    assetData
                                )
                        }
                    );

                if (!response.ok) {
                    throw new Error(`Server returned error for item ${i + 1}: ${response.statusText}`);
                }

                const data =
                    await response.json();
                
                savedList.push(data);

                // Incremental progress bar fill
                const progress = Math.round(((i + 1) / items.length) * 100);
                setSubmissionProgress(progress);
            }

            // Successfully added all assets, update state
            setAssets(
                (prev) => [
                    ...prev,
                    ...savedList
                ]
            );

            setSubmitStatus("success");

        } catch (error) {
            console.error("Submission error:", error);
            setSubmitStatus("error");
            alert(`Save failed: ${error.message}`);
        }
    };

    return (

        <div className="add-asset-wrapper">

            <Navbar
                page="addAsset"
                setPage={setPage}
                setIsLoggedin={
                    setIsLoggedin
                }
            />

            <div className="add-asset-container">

                <h2>
                    Add Purchase Order
                </h2>

                {/* VISUAL STEPPER */}
                <div className="stepper-container">
                    <div className="stepper-line">
                        <div 
                            className="stepper-line-progress"
                            style={{ width: step === 1 ? "0%" : "100%" }}
                        ></div>
                    </div>
                    
                    <div className={`stepper-step ${step === 1 ? "active" : "completed"}`}>
                        <div className="step-bubble">
                            {step === 2 ? <CheckCircle size={18} /> : "1"}
                        </div>
                        <span className="step-label">PO Settings</span>
                    </div>
                    
                    <div className={`stepper-step ${step === 2 ? "active" : ""}`}>
                        <div className="step-bubble">2</div>
                        <span className="step-label">Specifications</span>
                    </div>
                </div>

                <form
                    onSubmit={
                        handlePreSubmitCheck
                    }
                    noValidate
                >

                    {/* STEP 1: PO & QUANTITY CONFIGURATION */}

                    {step === 1 && (
                        <div className="po-section-card">
                            <div className="po-grid">
                                <div className="form-group">
                                    <label>PO Number</label>
                                    <div className="input-with-icon">
                                        <Hash size={18} />
                                        <input
                                            type="text"
                                            placeholder="e.g. PO20260021"
                                            value={poNumber}
                                            onChange={(e) =>
                                                setPoNumber(
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Purchase Date</label>
                                    <div className="input-with-icon">
                                        <Calendar size={18} />
                                        <input
                                            type="date"
                                            value={purchaseDate}
                                            onChange={(e) =>
                                                setPurchaseDate(
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Asset Category</label>
                                    <div className="input-with-icon">
                                        <Layers size={18} />
                                        <select
                                            value={selectedCategory}
                                            onChange={(e) =>
                                                setSelectedCategory(
                                                    e.target.value
                                                )
                                            }
                                            required
                                        >
                                            <option value="">Select Category</option>
                                            <option value="PC">Personal Computer (PC)</option>
                                            <option value="Printer">Printer</option>
                                            <option value="Keyboard">Keyboard</option>
                                            <option value="Mouse">Mouse</option>
                                            <option value="Monitor">Monitor</option>
                                            <option value="Router">Network Router</option>
                                            <option value="Laptop">Laptop Notebook</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Quantity to Generate</label>
                                    <div className="input-with-icon">
                                        <Package size={18} />
                                        <input
                                            type="number"
                                            min="1"
                                            max="50"
                                            value={quantity}
                                            onChange={(e) =>
                                                setQuantity(
                                                    Math.max(1, parseInt(e.target.value) || 1)
                                                )
                                            }
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="generate-btn-container">
                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={createItems}
                                >
                                    <span>Generate Assets Specification</span>
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: INDIVIDUAL ITEM FORM CARDS */}

                    {step === 2 && (
                        <div>
                            {/* BULK COPY ACTIONS CARD */}
                            {items.length > 1 && (
                                <div className="bulk-actions-card">
                                    <div className="bulk-actions-info">
                                        <Sparkles size={20} />
                                        <span>Use Item 1 details to bulk-populate the rest of the batch:</span>
                                    </div>
                                    <div className="bulk-btn-group">
                                        <button
                                            type="button"
                                            className="btn-bulk"
                                            onClick={() => handleBulkCopy("specs")}
                                        >
                                            <Layers size={14} />
                                            <span>Copy Specs Only</span>
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-bulk"
                                            onClick={() => handleBulkCopy("finance")}
                                        >
                                            <MapPin size={14} />
                                            <span>Copy Cost/Location</span>
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-bulk"
                                            onClick={() => handleBulkCopy("all")}
                                        >
                                            <Copy size={14} />
                                            <span>Copy All Fields</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* DYNAMIC FORMS LIST */}
                            {items.map((item, index) => {
                                const itemErrors = errors[index] || {};
                                const isItemValid = Object.keys(getItemErrors(item, index)).length === 0;

                                return (
                                    <div
                                        key={index}
                                        id={`item-card-${index}`}
                                        className="item-card"
                                    >
                                        <div className="item-card-header">
                                            <div className="item-card-title">
                                                <span className="item-badge">{item.category}</span>
                                                <h3>Item #{index + 1}</h3>
                                            </div>
                                            
                                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                {isItemValid ? (
                                                    <span style={{ color: "#10b981", fontSize: "13px", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
                                                        <CheckCircle size={16} /> Complete
                                                    </span>
                                                ) : (
                                                    <span style={{ color: "#f59e0b", fontSize: "13px", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
                                                        <AlertCircle size={16} /> Incomplete
                                                    </span>
                                                )}
                                                
                                                <button
                                                    type="button"
                                                    className="btn-delete-item"
                                                    title="Delete this item"
                                                    onClick={() => deleteItem(index)}
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="item-grid">
                                            <div className="form-group">
                                                <label>Generated Asset Tag</label>
                                                <div className="input-with-icon">
                                                    <Tag size={18} />
                                                    <input
                                                        type="text"
                                                        value={item.asset_tag}
                                                        className="read-only-input"
                                                        readOnly
                                                    />
                                                </div>
                                            </div>

                                            <div className="form-group">
                                                <label>Manufacturer</label>
                                                <div className="input-with-icon">
                                                    <Layers size={18} />
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. HP, Logitech, Dell"
                                                        value={item.manufacturer}
                                                        style={itemErrors.manufacturer ? { borderColor: "#ef4444" } : {}}
                                                        onChange={(e) =>
                                                            handleChange(
                                                                index,
                                                                "manufacturer",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </div>
                                                {itemErrors.manufacturer && (
                                                    <span className="field-error-message">{itemErrors.manufacturer}</span>
                                                )}
                                            </div>

                                            <div className="form-group">
                                                <label>Model Number</label>
                                                <div className="input-with-icon">
                                                    <FileText size={18} />
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. EliteBook 840"
                                                        value={item.model_number}
                                                        style={itemErrors.model_number ? { borderColor: "#ef4444" } : {}}
                                                        onChange={(e) =>
                                                            handleChange(
                                                                index,
                                                                "model_number",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </div>
                                                {itemErrors.model_number && (
                                                    <span className="field-error-message">{itemErrors.model_number}</span>
                                                )}
                                            </div>

                                            <div className="form-group">
                                                <label>Serial Number</label>
                                                <div className="input-with-icon">
                                                    <Hash size={18} />
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. SN00021"
                                                        value={item.serial_number}
                                                        style={itemErrors.serial_number ? { borderColor: "#ef4444" } : {}}
                                                        onChange={(e) =>
                                                            handleChange(
                                                                index,
                                                                "serial_number",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </div>
                                                {itemErrors.serial_number && (
                                                    <span className="field-error-message">{itemErrors.serial_number}</span>
                                                )}
                                            </div>

                                            <div className="form-group">
                                                <label>Location / Department</label>
                                                <div className="input-with-icon">
                                                    <MapPin size={18} />
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. HR, IT, Finance"
                                                        value={item.location_id}
                                                        style={itemErrors.location_id ? { borderColor: "#ef4444" } : {}}
                                                        onChange={(e) =>
                                                            handleChange(
                                                                index,
                                                                "location_id",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </div>
                                                {itemErrors.location_id && (
                                                    <span className="field-error-message">{itemErrors.location_id}</span>
                                                )}
                                            </div>

                                            <div className="form-group">
                                                <label>Purchase Cost (₹)</label>
                                                <div className="input-with-icon">
                                                    <DollarSign size={18} />
                                                    <input
                                                        type="number"
                                                        placeholder="e.g. 50000"
                                                        value={item.purchase_cost}
                                                        style={itemErrors.purchase_cost ? { borderColor: "#ef4444" } : {}}
                                                        onChange={(e) =>
                                                            handleChange(
                                                                index,
                                                                "purchase_cost",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </div>
                                                {itemErrors.purchase_cost && (
                                                    <span className="field-error-message">{itemErrors.purchase_cost}</span>
                                                )}
                                            </div>

                                        </div>
                                    </div>
                                );
                            })}

                            {/* FOOTER ACTIONS FOR STEP 2 */}
                            <div className="step-actions-footer">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => setStep(1)}
                                >
                                    <ArrowLeft size={18} />
                                    <span>Change PO Settings</span>
                                </button>
                                
                                <div style={{ display: "flex", gap: "12px" }}>
                                    <button
                                        type="button"
                                        className="btn-add-item"
                                        onClick={addMoreItems}
                                    >
                                        <Plus size={18} />
                                        <span>Add Another Item</span>
                                    </button>
                                    
                                    <button
                                        type="submit"
                                        className="btn-save"
                                    >
                                        <Save size={18} />
                                        <span>Save Purchase Order</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </form>

            </div>

            {/* PREVIEW & SUBMISSION LOADER MODAL OVERLAY */}

            {showSummaryModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        
                        {/* IDLE REVIEW STATE */}
                        {submitStatus === "idle" && (
                            <>
                                <div className="modal-header">
                                    <Layers size={24} />
                                    <h3>Review Purchase Order</h3>
                                </div>
                                <div className="modal-body">
                                    <p style={{ color: "var(--text-muted)", fontSize: "14px", marginTop: "0", marginBottom: "20px" }}>
                                        Please confirm the details of the batch order before committing to the database and dataset sheets.
                                    </p>
                                    
                                    <div className="summary-card">
                                        <div className="summary-item">
                                            <span className="summary-label">PO NUMBER</span>
                                            <span className="summary-value">{poNumber}</span>
                                        </div>
                                        <div className="summary-item">
                                            <span className="summary-label">PURCHASE DATE</span>
                                            <span className="summary-value">{purchaseDate}</span>
                                        </div>
                                        <div className="summary-item">
                                            <span className="summary-label">TOTAL ASSETS</span>
                                            <span className="summary-value">{items.length} items</span>
                                        </div>
                                        <div className="summary-item">
                                            <span className="summary-label">TOTAL CONTRACT COST</span>
                                            <span className="summary-value">
                                                ₹{items.reduce((sum, item) => sum + (Number(item.purchase_cost) || 0), 0).toLocaleString("en-IN")}
                                            </span>
                                        </div>
                                    </div>

                                    <h4 style={{ margin: "20px 0 10px 0", fontSize: "14px", color: "var(--text-dark)" }}>Batch Details</h4>
                                    <div className="modal-table-container">
                                        <table className="modal-table">
                                            <thead>
                                                <tr>
                                                    <th>Tag</th>
                                                    <th>Model</th>
                                                    <th>Serial No</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {items.map((item, idx) => (
                                                    <tr key={idx}>
                                                        <td><strong>{item.asset_tag}</strong></td>
                                                        <td>{item.manufacturer} {item.model_number}</td>
                                                        <td>{item.serial_number}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                <div className="modal-actions">
                                    <button
                                        className="btn-secondary"
                                        onClick={() => setShowSummaryModal(false)}
                                    >
                                        Edit Details
                                    </button>
                                    <button
                                        className="btn-save"
                                        onClick={executeSaving}
                                    >
                                        <CheckCircle size={18} />
                                        Confirm & Save Batch
                                    </button>
                                </div>
                            </>
                        )}

                        {/* SAVING IN-PROGRESS LOADER STATE */}
                        {submitStatus === "saving" && (
                            <div className="submission-card">
                                <Loader2 size={48} className="animate-spin" style={{ color: "#1e3a8a", margin: "0 auto 20px auto" }} />
                                <h3>Uploading Assets Batch</h3>
                                
                                <div className="progress-container">
                                    <div 
                                        className="progress-bar-fill"
                                        style={{ width: `${submissionProgress}%` }}
                                    ></div>
                                </div>
                                
                                <span className="submission-status-text">{submissionProgress}% Complete</span>
                                <p className="submission-details-text">
                                    Saving Item {currentSubmitIndex + 1} of {items.length} ({items[currentSubmitIndex]?.asset_tag})...
                                </p>
                            </div>
                        )}

                        {/* SUCCESS CELEBRATION STATE */}
                        {submitStatus === "success" && (
                            <div className="success-celebration">
                                <div className="success-icon-container">
                                    <CheckCircle size={40} />
                                </div>
                                <h3>Purchase Order Added!</h3>
                                <p>
                                    Successfully inserted {items.length} assets into the inventory. The physical Excel sheet and CSV datasets have been synchronized in real-time.
                                </p>
                                <button
                                    className="btn-primary"
                                    style={{ margin: "0 auto", padding: "12px 30px" }}
                                    onClick={() => {
                                        setShowSummaryModal(false);
                                        setPage("inventory");
                                    }}
                                >
                                    Go to Inventory Management
                                </button>
                            </div>
                        )}

                    </div>
                </div>
            )}

        </div>
    );
}

export default AddAsset;