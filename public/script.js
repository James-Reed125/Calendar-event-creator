const eventText = document.getElementById("event-text");
const extractButton = document.getElementById("extract-button");
const message = document.getElementById("message");

extractButton.addEventListener("click", async () => {
    const text = eventText.value.trim();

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

        message.textContent =
            "Sample response received: " + JSON.stringify(data.event);
    } catch (error) {
        message.textContent = error.message;
    } finally {
        extractButton.disabled = false;
    }
});