const express = require("express");

const router = express.Router();

const Asset = require("../models/Asset");
const { syncDatabaseToFiles } = require("../utils/syncHelper");


// GET ALL ASSETS

router.get("/", async (req, res) => {

    try {

        const assets =
            await Asset.find();

        res.json(assets);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
});


// ADD ASSET

router.post("/", async (req, res) => {

    try {

        const asset =
            new Asset(req.body);

        const savedAsset =
            await asset.save();

        // Sync with Excel/CSV files in background
        syncDatabaseToFiles();

        res.status(201).json(
            savedAsset
        );

    } catch (error) {

        res.status(400).json({
            message: error.message
        });
    }
});


// BULK DELETE ASSETS (SOFT DELETE)
router.post("/bulk-delete", async (req, res) => {
    try {
        const { ids } = req.body;
        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({
                message: "Invalid IDs array"
            });
        }

        const result = await Asset.updateMany(
            { _id: { $in: ids } },
            { status: "Condem" }
        );

        // Sync with Excel/CSV files in background
        syncDatabaseToFiles();

        res.json({
            message: `${result.modifiedCount} assets soft-deleted`,
            ids
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// DELETE ASSET (SOFT DELETE)

router.delete("/:id",
    async (req, res) => {

        try {

            const deletedAsset =
                await Asset.findByIdAndUpdate(
                    req.params.id,
                    { status: "Condem" },
                    { new: true }
                );

            if (!deletedAsset) {

                return res.status(404).json({
                    message:
                        "Asset not found"
                });
            }

            // Sync with Excel/CSV files in background
            syncDatabaseToFiles();

            res.json(deletedAsset);

        } catch (error) {

            res.status(500).json({
                message: error.message
            });
        }
    }
);


// UPDATE ASSET

router.put("/:id",
    async (req, res) => {

        try {

            const updatedAsset =
                await Asset.findByIdAndUpdate(
                    req.params.id,
                    req.body,
                    { new: true, runValidators: true }
                );

            if (!updatedAsset) {

                return res.status(404).json({
                    message:
                        "Asset not found"
                });
            }

            // Sync with Excel/CSV files in background
            syncDatabaseToFiles();

            res.json(updatedAsset);

        } catch (error) {

            res.status(400).json({
                message: error.message
            });
        }
    }
);

module.exports = router;