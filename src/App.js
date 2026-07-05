import React, {
    useState,
    useEffect
} from "react";

import AdminLogin from "./component/AdminLogin";

import Dashboard from "./component/Dashboard";

import AddAsset from "./component/AddAsset";

import Inventory from "./component/Inventory";

import Complaints from "./component/Complaints";

function App() {

    const [
        isLoggedin,
        setIsLoggedin
    ] = useState(false);

    const [
        page,
        setPage
    ] = useState("dashboard");

    const [
        assets,
        setAssets
    ] = useState([]);

    const [
        selectedCategory,
        setSelectedCategory
    ] = useState("");

    // FETCH ASSETS

    useEffect(() => {

        const fetchAssets =
            async () => {

                try {

                    const response =
                        await fetch(
                            "http://localhost:5000/api/assets"
                        );

                    const data =
                        await response.json();

                    console.log(
                        "Fetched Assets:",
                        data
                    );

                    setAssets(data);

                } catch (error) {

                    console.log(
                        "Fetch Error:",
                        error
                    );
                }
            };

        fetchAssets();

    }, []);

    // LOGIN

    if (!isLoggedin) {

        return (

            <AdminLogin
                setIsLoggedin={
                    setIsLoggedin
                }
            />
        );
    }

    return (

        <div>

            {
                page ===
                "dashboard" && (

                    <Dashboard
                        assets={assets}
                        setPage={setPage}
                        setIsLoggedin={
                            setIsLoggedin
                        }
                        setSelectedCategory={
                            setSelectedCategory
                        }
                    />
                )
            }

            {
                page ===
                "addAsset" && (

                    <AddAsset
                        assets={assets}
                        setAssets={setAssets}
                        setPage={setPage}
                        setIsLoggedin={
                            setIsLoggedin
                        }
                    />
                )
            }

            {
                page ===
                "inventory" && (

                    <Inventory
                        assets={assets}
                        setAssets={setAssets}
                        setPage={setPage}
                        setIsLoggedin={
                            setIsLoggedin
                        }
                        selectedCategory={
                            selectedCategory
                        }
                    />
                )
            }

            {
                page ===
                "complaints" && (

                    <Complaints
                        setPage={setPage}
                        setIsLoggedin={
                            setIsLoggedin
                        }
                    />
                )
            }

        </div>
    );
}

export default App;