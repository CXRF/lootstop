// ==========================================
// LOOTSTOP - CONTACT FORM
// Version 1.0
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById(
        "lootstop-contact-form"
    );

    const submitButton = document.getElementById(
        "contact-submit"
    );

    const status = document.getElementById(
        "contact-form-status"
    );

    if (!form || !submitButton || !status) return;

    if (window.LootStopBrowse?.test) {
        form.querySelectorAll("input,textarea,select,button").forEach(el => el.disabled = true);
        form.addEventListener("submit", event => event.preventDefault());
        status.textContent = "Sandbox preview. Messages are disabled.";
        return;
    }
    if (location.hash === "#inquiry") {
        const detail = window.LootStopInquiry?.consume();
        const fields = form.elements;
        if (!fields.subject.value) fields.subject.value = "product";
        if (detail && !fields.message.value) {
            fields.message.value = (window.LootStopI18n?.t("Hi LootStop, could you confirm availability, condition and price for the following?") || "Hi LootStop, could you confirm availability, condition and price for the following?") + "\n\n" + detail;
        }
    }
    let submitting = false;

    function showStatus(message, success = false) {

        status.textContent = message;

        status.style.color = success
            ? "#22C55E"
            : "#F87171";

    }

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        if (submitting) return;

        const formData = new FormData(form);

        const name = String(
            formData.get("name") || ""
        ).trim();

        const email = String(
            formData.get("email") || ""
        ).trim();

        const subject = String(
            formData.get("subject") || ""
        ).trim();

        const message = String(
            formData.get("message") || ""
        ).trim();

        const turnstileToken = String(
            formData.get("cf-turnstile-response") || ""
        ).trim();

        if (
            name.length < 2 ||
            name.length > 100 ||
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            !["product", "buy", "sell", "support", "other"]
                .includes(subject) ||
            message.length < 10 ||
            message.length > 3000
        ) {

            showStatus(
                "Please check your form information."
            );

            return;

        }

        if (!turnstileToken) {

            showStatus(
                "Please complete the security verification."
            );

            return;

        }

        submitting = true;

        submitButton.disabled = true;

        submitButton.textContent = "SENDING...";

        status.textContent = "";

        const controller = new AbortController();

        const timeout = setTimeout(
            () => controller.abort(),
            20000
        );

        try {

            const response = await fetch(
                "https://contact.lootstop.xyz/contact",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    signal: controller.signal,

                    body: JSON.stringify({
                        name,
                        email,
                        subject,
                        message,
                        turnstileToken
                    })

                }
            );

            const result = await response.json();

            if (!response.ok || result.success !== true) {

                throw new Error(
                    result.message ||
                    "Unable to send your message."
                );

            }

            form.reset();

            showStatus(
                "Your request was accepted. Please wait for a reply before sending it again.",
                true
            );

        } catch (error) {

            showStatus(
                error.name === "AbortError"
                    ? "Request timed out. Delivery could not be confirmed."
                    : error.message ||
                      "Something went wrong. Please try again."
            );

        } finally {

            clearTimeout(timeout);

            submitting = false;

            submitButton.disabled = false;

            submitButton.textContent = "Send Message";

            if (window.turnstile) {

                window.turnstile.reset();

            }

        }

    });

    submitButton.disabled = false;

});
