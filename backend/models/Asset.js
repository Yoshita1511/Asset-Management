const mongoose = require("mongoose");

const assetSchema = new mongoose.Schema({

    asset_tag: {
        type: String,
        required: true,
        unique: true
    },

    po_no: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    manufacturer: {
        type: String
    },

    model_number: {
        type: String
    },

    serial_number: {
        type: String
    },

    location_id: {
        type: String
    },

    purchase_date: {
        type: Date
    },

    purchase_cost: {
        type: Number
    },

    status: {
        type: String,
        enum: ["Active", "Condem"],
        default: "Active"
    }

});

module.exports = mongoose.model(
    "Asset",
    assetSchema
);