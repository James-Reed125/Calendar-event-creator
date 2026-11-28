const eventText = document.getElementById("event-text");
const extractButton = document.getElementById("extract-button");
const message = document.getElementById("message");
const eventDetails = document.getElementById("event-details");

extractButton.addEventListener("click", async () => {
    const text = eventText.value.trim();
    eventDetails.hidden = true;
    validationMessage.textContent = "";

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