const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema({
    ticket_id: {
        type: String,
        unique: true
    },
    location: {
        type: String,
        required: true
    },
    device: {
        type: String,
        required: true
    },
    problem: {
        type: String,
        required: true
    },
    urgency: {
        type: String,
        enum: ["Low", "Medium", "High", "Critical"],
        default: "Medium"
    },
    status: {
        type: String,
        enum: ["Pending", "In Progress", "Resolved"],
        default: "Pending"
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

const getLocationPrefix = (locationName) => {
    if (!locationName) return "LOC";
    const clean = locationName.trim().toUpperCase();
    
    // Explicit mappings for common locations
    if (clean.includes("HR")) return "HR";
    if (clean.includes("FINANCE") || clean.includes("FIN")) return "FIN";
    if (clean.includes("SUPPORT") || clean.includes("IT")) return "IT";
    if (clean.includes("ADMIN") || clean.includes("ADM")) return "ADM";
    if (clean.includes("SERVER") || clean.includes("SRV")) return "SRV";
    if (clean.includes("CONFERENCE") || clean.includes("CONF")) return "CONF";
    if (clean.includes("RECEPTION") || clean.includes("REC")) return "REC";
    if (clean.includes("MARKETING") || clean.includes("MKT")) return "MKT";
    if (clean.includes("SECURITY") || clean.includes("SEC")) return "SEC";
    if (clean.includes("OPERATION") || clean.includes("OP")) return "OPS";
    if (clean.includes("EXECUTIVE") || clean.includes("EXEC")) return "EXEC";
    if (clean.includes("TRAINING") || clean.includes("TRN")) return "TRN";
    if (clean.includes("AUDIT") || clean.includes("AUD")) return "AUD";
    if (clean.includes("DISPATCH") || clean.includes("DISP")) return "DISP";
    if (clean.includes("BILLING") || clean.includes("BIL")) return "BILL";

    // Fallback: extract first word or first 3-4 letters
    const match = clean.match(/[A-Z]{2,4}/);
    if (match) return match[0];
    
    return clean.replace(/[^A-Z]/g, "").substring(0, 4) || "LOC";
};

// Pre-save hook to generate ticket_id of format LOCATION-NUMBER
complaintSchema.pre("save", async function(next) {
    if (!this.ticket_id) {
        const prefix = getLocationPrefix(this.location);
        const count = await mongoose.model("Complaint").countDocuments({
            ticket_id: { $regex: new RegExp("^" + prefix + "-") }
        });
        this.ticket_id = `${prefix}-${String(count + 1).padStart(4, "0")}`;
    }
    next();
});

const ComplaintModel = mongoose.model("Complaint", complaintSchema);
ComplaintModel.getLocationPrefix = getLocationPrefix;

module.exports = ComplaintModel;
