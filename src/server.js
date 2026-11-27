const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.post("/extract", (req, res) => {
    const text = req.body?.text;

    if (typeof text !== "string" || text.trim() === "") {
        return res.status(400).json({
            error: "Paste an event description first."
        });
    }

    // Temporary sample response while Gemini is unavailable.
    res.json({
        sample: true,
        event: {
            title: "CS 193 study group",
            date: "2026-12-03",
            startTime: "16:00",
            endTime: "17:00",
            location: "Lawson room 101"
        }
    });
});

app.listen(3000, () => {
    console.log("Open http://localhost:3000 in your browser");
});