const mongoose = require("mongoose");
const csv = require("csv-parser");
const fs = require("fs");
require("dotenv").config();

const Asset = require("./models/Asset");

mongoose.connect(process.env.MONGO_URI)
.then(() => {

    console.log("MongoDB Connected");

    const results = [];

    fs.createReadStream("iocl_asset_dataset_updated.csv")
        .pipe(csv())

        .on("data", (data) => {
            results.push(data);
        })

        .on("end", async () => {

            try {

                await Asset.deleteMany();

                await Asset.insertMany(results);

                console.log("Dataset Imported Successfully");

                process.exit();

            } catch (error) {

                console.log(error);

                process.exit(1);
            }
        });
});