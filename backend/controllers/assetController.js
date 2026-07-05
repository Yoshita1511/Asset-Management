const Asset = require("../models/Asset");

// Get all assets
const getAssets = async (req, res) => {

    try {

        const assets = await Asset.find();

        res.json(assets);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};

// Add asset
const addAsset = async (req, res) => {

    try {

        const newAsset = new Asset(req.body);

        const savedAsset = await newAsset.save();

        res.status(201).json(savedAsset);

    } catch (error) {

        res.status(400).json({
            message: error.message
        });
    }
};

// Delete asset
const deleteAsset = async (req, res) => {

    try {

        await Asset.findByIdAndDelete(req.params.id);

        res.json({
            message: "Asset deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getAssets,
    addAsset,
    deleteAsset
};