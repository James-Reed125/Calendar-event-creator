const eventText = document.getElementById("event-text");
const extractButton = document.getElementById("extract-button");
const message = document.getElementById("message");
const eventDetails = document.getElementById("event-details");

extractButton.addEventListener("click", async () => {
    const text = eventText.value.trim();
    eventDetails.hidden = true;
    validationMessage.textContent = "";
    saveMessage.textContent = "";
    calendarEventLink.hidden = true;

    if (text === "") {
        message.textContent = "Paste an event description first.";
        return;
    }

    extractButton.disabled = true;
    message.textContent = "Processing...";

    try {
        const response = await fetch("/extract", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text: text })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not extract the event.");
        }

        const event = data.event;

        document.getElementById("event-title").value = event.title ?? "";
        document.getElementById("event-date").value = event.date ?? "";
        document.getElementById("start-time").value = event.startTime ?? "";
        document.getElementById("end-time").value = event.endTime ?? "";
        document.getElementById("event-location").value = event.location ?? "";

        eventDetails.hidden = false;
        message.textContent = "Review and edit the event details below.";
    } catch (error) {
        message.textContent = error.message;
    } finally {
        extractButton.disabled = false;
    }
});
const checkButton = document.getElementById("check-button");
const validationMessage = document.getElementById("validation-message");

const titleInput = document.getElementById("event-title");
const dateInput = document.getElementById("event-date");
const startInput = document.getElementById("start-time");
const endInput = document.getElementById("end-time");

function validateEventDetails() {
    if (titleInput.value.trim() === "") {
        return "Please enter an event title.";
    }

    if (!dateInput.value || !dateInput.checkValidity()) {
        return "Please enter a valid event date.";
    }

    if (!startInput.value || !startInput.checkValidity()) {
        return "Please enter a valid start time.";
    }

    if (!endInput.value || !endInput.checkValidity()) {
        return "Please enter a valid end time.";
    }

    if (endInput.value <= startInput.value) {
        return "The end time must be after the start time on the same day.";
    }

    return "";
}

checkButton.addEventListener("click", () => {
    const error = validateEventDetails();

    if (error !== "") {
        validationMessage.textContent = error;
        return;
    }

    validationMessage.textContent =
        "Details look valid. Calendar saving will be added next.";
});

eventDetails.addEventListener("input", () => {
    validationMessage.textContent = "";
});
const calendarStatus = document.getElementById("calendar-status");

async function checkCalendarConnection() {
    try {
        const response = await fetch("/auth/status");

        if (!response.ok) {
            throw new Error("Could not check calendar connection.");
        }

        const data = await response.json();
        const result = new URLSearchParams(window.location.search)
            .get("calendar");

        if (data.connected) {
            calendarStatus.textContent = "Google Calendar connected.";
        } else if (result === "cancelled") {
            calendarStatus.textContent = "Google Calendar connection cancelled.";
        } else if (result === "error") {
            calendarStatus.textContent =
                "Could not connect Google Calendar. Please try again.";
        } else {
            calendarStatus.textContent = "Google Calendar is not connected.";
        }
    } catch (error) {
        calendarStatus.textContent = error.message;
    }
}

checkCalendarConnection();

const saveButton = document.getElementById("save-button");
const saveMessage = document.getElementById("save-message");
const calendarEventLink = document.getElementById("calendar-event-link");

let pendingEventId = "";
let pendingEventDetails = "";
let savedEventDetails = "";

saveButton.addEventListener("click", async () => {
    const validationError = validateEventDetails();

    if (validationError !== "") {
        validationMessage.textContent = validationError;
        return;
    }

    validationMessage.textContent = "";

    const event = {
        title: titleInput.value.trim(),
        date: dateInput.value,
        startTime: startInput.value,
        endTime: endInput.value,
        location: document.getElementById("event-location").value.trim()
    };

    const details = JSON.stringify(event);

    if (details === savedEventDetails) {
        saveMessage.textContent = "These details have already been saved.";
        return;
    }

    if (details !== pendingEventDetails) {
        pendingEventId = crypto.randomUUID().replaceAll("-", "");
        pendingEventDetails = details;
    }

    saveButton.disabled = true;
    saveMessage.textContent = "Saving...";
    calendarEventLink.hidden = true;

    try {
        const response = await fetch("/calendar/events", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                ...event,
                eventId: pendingEventId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not save the event.");
        }

        savedEventDetails = details;
        saveMessage.textContent = "Event saved to Google Calendar.";

        calendarEventLink.href = data.url;
        calendarEventLink.hidden = false;
    } catch (error) {
        saveMessage.textContent = error.message;
    } finally {
        saveButton.disabled = false;
    }
});

eventDetails.addEventListener("input", () => {
    saveMessage.textContent = "";
    calendarEventLink.hidden = true;
});