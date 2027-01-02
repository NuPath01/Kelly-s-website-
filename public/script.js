const yearSpan = document.getElementById("year");
const currentYear = new Date().getFullYear();
yearSpan.textContent = currentYear;
const contactForm = document.querySelector("#contact form");
const formMessage = document.getElementById("formMessage");

// Remember when the page opened. Bots fill in forms within a second or two,
// so the server uses this to tell them apart from people.
const pageOpenedAt = Date.now();

// "async" lets this function wait for the server's answer with "await".
async function handleFormSubmit(event) {
    event.preventDefault();

    // Gather what the visitor typed, using each input's "name" attribute.
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData);
    data.secondsOnPage = (Date.now() - pageOpenedAt) / 1000; // milliseconds to seconds

    formMessage.textContent = "Sending...";

    try {
        // Send the data to our back end (the /api/contact route in server.js).
        const response = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            formMessage.textContent = "Thanks! We'll get back to you soon.";
            contactForm.reset(); // clear the form
        } else {
            // The server explains what was wrong, for example a missing field.
            const result = await response.json();
            formMessage.textContent = result.error;
        }
    } catch (error) {
        // This happens if the server can't be reached at all.
        formMessage.textContent = "Sorry, we couldn't send your message. Please try again later.";
    }
}

contactForm.addEventListener("submit", handleFormSubmit);
