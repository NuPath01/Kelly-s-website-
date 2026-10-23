const yearSpan = document.getElementById("year");
const currentYear = new Date().getFullYear();
yearSpan.textContent = currentYear;
const contactForm = document.querySelector("#contact form");
const formMessage = document. getElementById("formMessage");

function handleFormSubmit(event) {
    event.preventDefault();
    formMessage.textContent = "Thanks! We'll get back to you soon.";

}

contactForm.addEventListener("submit", handleFormSubmit);