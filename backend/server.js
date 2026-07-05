const express = require("express");

const mongoose = require("mongoose");

const cors = require("cors");

require("dotenv").config();

const assetRoutes =
    require("./routes/assetRoutes");

const complaintRoutes =
    require("./routes/complaintRoutes");

const app = express();


// MIDDLEWARE

app.use(cors());

app.use(express.json());


// ROUTES

app.use(
    "/api/assets",
    assetRoutes
);

app.use(
    "/api/complaints",
    complaintRoutes
);


// MONGODB CONNECTION

mongoose.connect(
    process.env.MONGO_URI
)

.then(() => {

    console.log(
        "MongoDB Connected"
    );

})

.catch((error) => {

    console.log(error);

});


// SERVER

const PORT =
    process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(
        `Server running on port ${PORT}`
    );

});