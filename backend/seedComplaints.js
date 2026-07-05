const mongoose = require("mongoose");
require("dotenv").config();
const Complaint = require("./models/Complaint");
const { syncDatabaseToFiles } = require("./utils/syncHelper");

const locations = [
    "HR Dept (1st Floor)",
    "Finance Wing (Block B)",
    "IT Support Center",
    "Admin Office",
    "Conference Room A",
    "Billing Section",
    "Server Room",
    "Reception Desk",
    "Marketing Wing",
    "Security Desk (Main Gate)",
    "Operations Control Room",
    "Executive Cabin 3",
    "Training Lab 1",
    "Audit Dept",
    "Dispatch Section"
];

const devices = [
    "HP EliteBook Laptop",
    "Dell OptiPlex PC",
    "Canon LBP6030 Printer",
    "Cisco Network Router",
    "Logitech Wireless Mouse",
    "Samsung 24\" IPS Monitor",
    "Epson L3150 Scanner",
    "Logitech Keyboard K120",
    "Netgear 8-Port Switch",
    "APC 600VA UPS",
    "Sony Projector DX221",
    "D-Link Access Point"
];

const problems = [
    "System throws Blue Screen of Death (BSOD) randomly during operations.",
    "Paper jam error is constantly flashing even when there is no paper in the tray.",
    "Keys 'W', 'A', 'S', 'D' are unresponsive and sticky.",
    "Mouse pointer jumps erratically across the screen.",
    "The display is showing vertical green lines and flickers heavily.",
    "Unable to connect to the IOCL local network; Wi-Fi authentication fails.",
    "Scanner glass is scratched and leaves black streaks on documents.",
    "UPS makes a continuous loud beeping sound and does not hold a charge.",
    "The projector bulb is dim and colors are washed out.",
    "Ethernet port is loose; network connection disconnects when the cable moves.",
    "System is running extremely slow and CPU usage is constantly at 100%.",
    "The CPU fans are making a loud grinding noise, likely overheating.",
    "Printer is printing faded text on the right side of the pages.",
    "Access point frequently drops client connections under heavy load.",
    "HDMI port does not output audio to the external monitor."
];

const urgencies = ["Low", "Medium", "High", "Critical"];
const statuses = ["Pending", "In Progress", "Resolved"];

const seedComplaints = async () => {
    try {
        console.log("Connecting to MongoDB for seeding...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB.");

        // Clear existing complaints to start fresh with a clean set of 50 samples
        await Complaint.deleteMany({});
        console.log("Cleared existing complaints.");

        const sampleComplaints = [];

        for (let i = 0; i < 50; i++) {
            const randomLocation = locations[Math.floor(Math.random() * locations.length)];
            const randomDevice = devices[Math.floor(Math.random() * devices.length)];
            const randomProblem = problems[Math.floor(Math.random() * problems.length)];
            
            // Bias status and urgency slightly
            let urgency = "Medium";
            if (i % 4 === 0) urgency = "Critical";
            else if (i % 4 === 1) urgency = "High";
            else if (i % 4 === 2) urgency = "Low";

            let status = "Pending";
            if (i % 3 === 0) status = "Resolved";
            else if (i % 3 === 1) status = "In Progress";

            // Generate a random date within the last 15 days
            const createdDate = new Date();
            createdDate.setDate(createdDate.getDate() - Math.floor(Math.random() * 15));
            createdDate.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));

            sampleComplaints.push({
                location: randomLocation,
                device: `${randomDevice} (Tag: 26${randomDevice.substring(0, 2).toUpperCase()}${String(10 + i).padStart(2, '0')})`,
                problem: randomProblem,
                urgency: urgency,
                status: status,
                created_at: createdDate
            });
        }

        // Sort by date created asc (oldest first) so oldest ticket gets lowest number
        sampleComplaints.sort((a, b) => a.created_at - b.created_at);

        const prefixCounters = {};
        const getLocationPrefix = Complaint.getLocationPrefix;

        // Assign sequential ticket_id (location-number)
        sampleComplaints.forEach((comp) => {
            const prefix = getLocationPrefix(comp.location);
            if (!prefixCounters[prefix]) {
                prefixCounters[prefix] = 0;
            }
            prefixCounters[prefix] += 1;
            comp.ticket_id = `${prefix}-${String(prefixCounters[prefix]).padStart(4, "0")}`;
        });

        await Complaint.insertMany(sampleComplaints);
        console.log("Successfully seeded 50 sample complaints into MongoDB.");

        // Sync with files
        console.log("Syncing database to Excel/CSV...");
        await syncDatabaseToFiles();
        console.log("Synchronization complete.");

        process.exit(0);
    } catch (error) {
        console.error("Error seeding complaints:", error);
        process.exit(1);
    }
};

seedComplaints();
