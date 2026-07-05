const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");
const Asset = require("../models/Asset");
const Complaint = require("../models/Complaint");

const formatDate = (date) => {
    if (!date) return "";
    const d = new Date(date);
    if (isNaN(d.getTime())) return "";
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} 00:00:00`;
};

const escapeCSV = (val) => {
    if (val === null || val === undefined) return "";
    let str = String(val);
    if (str.includes(",") || str.includes("\"") || str.includes("\n") || str.includes("\r")) {
        str = str.replace(/"/g, '""');
        return `"${str}"`;
    }
    return str;
};

const syncDatabaseToFiles = async () => {
    try {
        const assets = await Asset.find();
        const complaints = await Complaint.find();
        
        // 1. UPDATE CSV FILE
        const headers = [
            "po_no",
            "asset_tag",
            "category",
            "manufacturer",
            "model_number",
            "serial_number",
            "assigned_to",
            "location_id",
            "purchase_date",
            "purchase_cost",
            "status"
        ];
        
        const csvRows = assets.map(asset => {
            return [
                escapeCSV(asset.po_no),
                escapeCSV(asset.asset_tag),
                escapeCSV(asset.category),
                escapeCSV(asset.manufacturer),
                escapeCSV(asset.model_number),
                escapeCSV(asset.serial_number),
                "",
                escapeCSV(asset.location_id),
                formatDate(asset.purchase_date),
                asset.purchase_cost !== undefined && asset.purchase_cost !== null ? asset.purchase_cost : "",
                escapeCSV(asset.status || "Active")
            ].join(",");
        });
        
        const csvContent = [headers.join(","), ...csvRows].join("\n") + "\n";
        const csvPath = path.join(__dirname, "../iocl_asset_dataset_updated.csv");
        fs.writeFileSync(csvPath, csvContent, "utf8");
        console.log(`Sync: CSV written to ${csvPath} (${assets.length} assets)`);

        // 2. UPDATE EXCEL FILE
        const xlsxData = assets.map(asset => ({
            "po_no": asset.po_no || "",
            "asset_tag": asset.asset_tag || "",
            "category": asset.category || "",
            "manufacturer": asset.manufacturer || "",
            "model_number": asset.model_number || "",
            "serial_number": asset.serial_number || "",
            "assigned_to": "",
            "location_id": asset.location_id || "",
            "purchase_date": formatDate(asset.purchase_date),
            "purchase_cost": asset.purchase_cost !== undefined && asset.purchase_cost !== null ? Number(asset.purchase_cost) : "",
            "status": asset.status || "Active"
        }));

        const wb = XLSX.utils.book_new();
        const wsAssets = XLSX.utils.json_to_sheet(xlsxData, { header: headers });
        XLSX.utils.book_append_sheet(wb, wsAssets, "Assets");
        
        const complaintHeaders = [
            "id",
            "location",
            "device",
            "problem",
            "urgency",
            "status",
            "created_at"
        ];
        
        const complaintsXlsxData = complaints.map(complaint => ({
            "id": complaint.ticket_id || `LOC-${complaint._id.toString().substring(18)}`,
            "location": complaint.location || "",
            "device": complaint.device || "",
            "problem": complaint.problem || "",
            "urgency": complaint.urgency || "",
            "status": complaint.status || "Pending",
            "created_at": formatDate(complaint.created_at)
        }));
        
        const wsComplaints = XLSX.utils.json_to_sheet(complaintsXlsxData, { header: complaintHeaders });
        XLSX.utils.book_append_sheet(wb, wsComplaints, "Complaints");
        
        const xlsxPath = path.join(__dirname, "../iocl_asset_dataset_updated.xlsx");
        XLSX.writeFile(wb, xlsxPath);
        console.log(`Sync: Excel written to ${xlsxPath} (with Assets and Complaints sheets)`);
        
        return true;
    } catch (error) {
        console.error("Error during database to file sync:", error);
        return false;
    }
};

module.exports = {
    syncDatabaseToFiles
};
