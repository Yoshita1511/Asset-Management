const express = require("express");
const router = express.Router();
const Complaint = require("../models/Complaint");
const { syncDatabaseToFiles } = require("../utils/syncHelper");

// GET ALL COMPLAINTS
router.get("/", async (req, res) => {
    try {
        const complaints = await Complaint.find().sort({ created_at: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// FILE A NEW COMPLAINT
router.post("/", async (req, res) => {
    try {
        const complaint = new Complaint(req.body);
        const savedComplaint = await complaint.save();
        
        // Update Excel file in background
        await syncDatabaseToFiles();
        
        res.status(201).json(savedComplaint);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// UPDATE COMPLAINT STATUS OR DETAILS
router.put("/:id", async (req, res) => {
    try {
        const updatedComplaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedComplaint) {
            return res.status(404).json({ message: "Complaint not found" });
        }
        
        // Update Excel file in background
        await syncDatabaseToFiles();
        
        res.json(updatedComplaint);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
