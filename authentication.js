const dialog = document.querySelector("#login-dialog");
const isStandalonePage = document.body.classList.contains("login-page");
const form = document.querySelector("#login-form");
const email = document.querySelector("#login-email");
const password = document.querySelector("#login-password");
const confirmPassword = document.querySelector("#login-confirm-password");
const confirmField = document.querySelector("#login-confirm-field");
const validationFields = [email, password, confirmPassword];
const passwordToggles = document.querySelectorAll("[data-password-target]");
const feedback = document.querySelector("#login-feedback");
const closeLink = document.querySelector(".login-close");
const homeLink = document.querySelector(".login-wordmark");
const eyebrow = document.querySelector("#login-eyebrow");
const title = document.querySelector("#login-title");
const description = document.querySelector("#login-description");
const submitButton = document.querySelector("#login-submit");
const modePrompt = document.querySelector("#login-mode-prompt");
const modeToggle = document.querySelector("#login-mode-toggle");
let mode = "sign-in";
let hasAttemptedSubmit = false;

if (isStandalonePage) {
    dialog.showModal();
}

passwordToggles.forEach(toggle => {
    toggle.addEventListener("click", () => {
        const input = document.getElementById(toggle.dataset.passwordTarget);
        const showPassword = input.type === "password";
        input.type = showPassword ? "text" : "password";
        toggle.setAttribute("aria-pressed", String(showPassword));
        toggle.setAttribute(
            "aria-label",
            `${showPassword ? "Hide" : "Show"} ${input.labels[0].textContent.toLowerCase()}`
        );
        toggle.querySelector(".material-symbols-rounded").textContent =
            showPassword ? "visibility_off" : "visibility";
    });
});

function getFieldError(field) {
    if (field.validity.valueMissing) {
        if (field === email) {
            return "Enter your email address.";
        }

        return field === confirmPassword
            ? "Re-enter your password."
            : "Enter your password.";
    }

    if (field.validity.typeMismatch) {
        return "Enter a valid email address.";
    }

    if (field.validity.tooShort) {
        return "Use at least 8 characters.";
    }

    if (
        field === confirmPassword &&
        field.value &&
        field.value !== password.value
    ) {
        return "Passwords do not match.";
    }

    return "";
}

function updateFieldError(field) {
    const error = document.querySelector(`#${field.id}-error`);
    const message = getFieldError(field);
    error.textContent = message;
    error.hidden = !message;
    field.setAttribute("aria-invalid", String(Boolean(message)));
    return Boolean(message);
}

function clearFieldErrors() {
    validationFields.forEach(field => {
        const error = document.querySelector(`#${field.id}-error`);
        error.textContent = "";
        error.hidden = true;
        field.setAttribute("aria-invalid", "false");
    });
}

function validateForm() {
    const activeFields = mode === "sign-up"
        ? validationFields
        : [email, password];
    let firstInvalidField = null;

    activeFields.forEach(field => {
        if (updateFieldError(field) && !firstInvalidField) {
            firstInvalidField = field;
        }
    });

    if (firstInvalidField) {
        firstInvalidField.focus();
        return false;
    }

    return true;
}

validationFields.forEach(field => {
    field.addEventListener("input", () => {
        if (!hasAttemptedSubmit) {
            return;
        }

        const activeFields = mode === "sign-up"
            ? validationFields
            : [email, password];
        activeFields.forEach(updateFieldError);
    });
});

modeToggle.addEventListener("click", () => {
    mode = mode === "sign-in" ? "sign-up" : "sign-in";
    const signingUp = mode === "sign-up";

    form.reset();
    feedback.hidden = true;
    hasAttemptedSubmit = false;
    clearFieldErrors();
    confirmField.hidden = !signingUp;
    confirmPassword.required = signingUp;
    password.autocomplete = signingUp ? "new-password" : "current-password";
    password.minLength = signingUp ? 8 : 0;
    eyebrow.textContent = signingUp ? "JOIN BASTET" : "WELCOME BACK";
    title.textContent = signingUp ? "Create your account" : "Sign in";
    description.textContent = signingUp
        ? "Create an account to make Bastet your own."
        : "Pick up where your next great story begins.";
    submitButton.textContent = signingUp ? "Create account" : "Sign in";
    modePrompt.textContent = signingUp
        ? "Already have an account?"
        : "New to Bastet?";
    modeToggle.textContent = signingUp ? "Sign in" : "Sign up";

    passwordToggles.forEach(toggle => {
        toggle.setAttribute("aria-pressed", "false");
        toggle.setAttribute(
            "aria-label",
            `Show ${document.getElementById(toggle.dataset.passwordTarget).labels[0].textContent.toLowerCase()}`
        );
        toggle.querySelector(".material-symbols-rounded").textContent = "visibility";
        document.getElementById(toggle.dataset.passwordTarget).type = "password";
    });
});

document.querySelectorAll("[data-open-authentication]").forEach(button => {
    button.addEventListener("click", () => {
        const requestedMode = button.dataset.authenticationMode === "sign-up"
            ? "sign-up"
            : "sign-in";

        if (mode !== requestedMode) {
            modeToggle.click();
        }

        if (!dialog.open) {
            dialog.showModal();
        }
    });
});

form.addEventListener("submit", event => {
    event.preventDefault();
    feedback.hidden = true;
    hasAttemptedSubmit = true;

    if (!validateForm()) {
        return;
    }

    feedback.textContent = mode === "sign-up"
        ? "Account creation is not connected yet. Your information was not sent or saved."
        : "Sign-in is not connected yet. Your credentials were not sent or saved.";
    feedback.hidden = false;
});

let closeTimer = 0;

function animateDialogClose(onClosed) {
    window.clearTimeout(closeTimer);
    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
        onClosed();
        return;
    }

    dialog.classList.add("is-closing");
    closeTimer = window.setTimeout(() => {
        dialog.classList.remove("is-closing");
        onClosed();
    }, 200);
}

function returnToBastet(destination) {
    animateDialogClose(() => window.location.assign(destination));
}

closeLink.addEventListener("click", event => {
    event.preventDefault();

    if (isStandalonePage) {
        returnToBastet(closeLink.href);
        return;
    }

    animateDialogClose(() => dialog.close());
});

dialog.addEventListener("cancel", event => {
    event.preventDefault();

    if (isStandalonePage) {
        returnToBastet(new URL("index.html", window.location.href).href);
        return;
    }

    animateDialogClose(() => dialog.close());
});

dialog.addEventListener("close", () => {
    form.reset();
    feedback.hidden = true;
    hasAttemptedSubmit = false;
    clearFieldErrors();

    passwordToggles.forEach(toggle => {
        const input = document.getElementById(toggle.dataset.passwordTarget);
        input.type = "password";
        toggle.setAttribute("aria-pressed", "false");
        toggle.setAttribute(
            "aria-label",
            `Show ${input.labels[0].textContent.toLowerCase()}`
        );
        toggle.querySelector(".material-symbols-rounded").textContent = "visibility";
    });
});

homeLink.addEventListener("click", event => {
    if (isStandalonePage) {
        return;
    }

    event.preventDefault();
    window.location.hash = "#home";
    animateDialogClose(() => dialog.close());
});
