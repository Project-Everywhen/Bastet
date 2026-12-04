/**
 * Bastet — frontend authentication prototype.
 *
 * Shared validation, password-reveal and prototype session helpers used by
 * login.html and signup.html.
 *
 * SECURITY NOTE: this is a front-end prototype only. Nothing is sent to a
 * server. Raw passwords are never written to storage — only a lightweight
 * session marker (email, display name, timestamp) is kept so the UI can greet
 * the viewer. Do not present this as real authentication.
 */

export const PROTOTYPE_SESSION_KEY = "bastet.auth.session.v1";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_PATTERN = /^[\p{L}\p{M}' .-]+$/u;

/* ——————————————————————————————————————————————————————————
   Field validators: return an error message, or "" when valid.
   Every validator receives (value, form) so cross-field rules
   such as password confirmation can read sibling inputs.
   —————————————————————————————————————————————————————————— */

export function validateName(value) {
    const name = String(value ?? "").trim();

    if (!name) {
        return "Enter your name.";
    }

    if (name.length < 2) {
        return "Use at least 2 characters.";
    }

    if (name.length > 60) {
        return "Keep your name under 60 characters.";
    }

    if (!NAME_PATTERN.test(name)) {
        return "Use letters, spaces, hyphens or apostrophes only.";
    }

    return "";
}

export function validateEmail(value) {
    const email = String(value ?? "").trim();

    if (!email) {
        return "Enter your email address.";
    }

    if (email.length > 254) {
        return "That email address is too long.";
    }

    if (!EMAIL_PATTERN.test(email)) {
        return "Enter a valid email address, like name@example.com.";
    }

    return "";
}

export function validatePassword(value) {
    const password = String(value ?? "");

    if (!password) {
        return "Enter a password.";
    }

    if (password.length < 8) {
        return "Use at least 8 characters.";
    }

    if (password.length > 128) {
        return "Keep your password under 128 characters.";
    }

    if (!/[A-Za-z]/.test(password)) {
        return "Include at least one letter.";
    }

    if (!/\d/.test(password)) {
        return "Include at least one number.";
    }

    return "";
}

export function validateLoginPassword(value) {
    const password = String(value ?? "");

    if (!password) {
        return "Enter your password.";
    }

    if (password.length < 8) {
        return "Passwords are at least 8 characters.";
    }

    return "";
}

export function validateConfirmPassword(value, form) {
    const password = form?.elements?.namedItem("password")?.value ?? "";
    const confirmation = String(value ?? "");

    if (!confirmation) {
        return "Confirm your password.";
    }

    if (confirmation !== password) {
        return "Passwords don't match.";
    }

    return "";
}

/* ——————————————————————————————————————————————————————————
   Error presentation
   —————————————————————————————————————————————————————————— */

function errorNodeFor(field) {
    const ids = String(field.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter(Boolean);

    for (const id of ids) {
        const node = document.getElementById(id);

        if (node && node.classList.contains("auth-field-error")) {
            return node;
        }
    }

    return null;
}

export function setFieldError(field, message) {
    if (!field) {
        return;
    }

    const node = errorNodeFor(field);

    field.classList.add("is-invalid");
    field.setAttribute("aria-invalid", "true");
    field.closest(".auth-input-wrap")?.classList.add("is-invalid");

    if (node) {
        node.textContent = message;
        node.hidden = false;
    }
}

export function clearFieldError(field) {
    if (!field) {
        return;
    }

    const node = errorNodeFor(field);

    field.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
    field.closest(".auth-input-wrap")?.classList.remove("is-invalid");

    if (node) {
        node.textContent = "";
        node.hidden = true;
    }
}

/* ——————————————————————————————————————————————————————————
   Form wiring
   —————————————————————————————————————————————————————————— */

export function createFormValidator(form, validators) {
    const entries = Object.entries(validators)
        .map(([name, validate]) => ({
            field: form?.elements?.namedItem(name),
            validate
        }))
        .filter(entry => entry.field instanceof HTMLElement && typeof entry.validate === "function");

    const touched = new Set();

    function validateField(field, validate) {
        const message = validate(field.value, form);

        if (message) {
            setFieldError(field, message);
            return false;
        }

        clearFieldError(field);
        return true;
    }

    entries.forEach(({ field, validate }) => {
        field.addEventListener("blur", () => {
            touched.add(field.name);
            validateField(field, validate);
        });

        field.addEventListener("input", () => {
            if (touched.has(field.name)) {
                validateField(field, validate);
            }
        });
    });

    function validateAll() {
        let firstInvalid = null;

        entries.forEach(({ field, validate }) => {
            touched.add(field.name);

            if (!validateField(field, validate) && !firstInvalid) {
                firstInvalid = field;
            }
        });

        if (firstInvalid) {
            firstInvalid.focus();
            return false;
        }

        return true;
    }

    return { validateAll };
}

/* ——————————————————————————————————————————————————————————
   Password visibility
   —————————————————————————————————————————————————————————— */

export function initPasswordToggles(root = document) {
    root.querySelectorAll("[data-reveal]").forEach(button => {
        const input = document.getElementById(button.dataset.reveal || "");

        if (!input) {
            return;
        }

        button.addEventListener("click", () => {
            const reveal = input.type === "password";

            input.type = reveal ? "text" : "password";
            button.setAttribute("aria-pressed", String(reveal));
            button.setAttribute("aria-label", reveal ? "Hide password" : "Show password");

            const icon = button.querySelector(".material-symbols-rounded");

            if (icon) {
                icon.textContent = reveal ? "visibility_off" : "visibility";
            }
        });
    });
}

/* ——————————————————————————————————————————————————————————
   Prototype session marker. Never stores the password.
   —————————————————————————————————————————————————————————— */

export function savePrototypeSession({ email, name, remember = true }) {
    const session = {
        email: String(email ?? "").trim(),
        name: String(name ?? "").trim(),
        signedInAt: new Date().toISOString()
    };

    try {
        window.localStorage.removeItem(PROTOTYPE_SESSION_KEY);
        window.sessionStorage.removeItem(PROTOTYPE_SESSION_KEY);

        const target = remember ? window.localStorage : window.sessionStorage;
        target.setItem(PROTOTYPE_SESSION_KEY, JSON.stringify(session));
        return true;
    } catch {
        return false;
    }
}

export function readPrototypeSession() {
    const storages = [];

    try {
        storages.push(window.localStorage);
    } catch {
        /* localStorage can be unavailable in private modes. */
    }

    try {
        storages.push(window.sessionStorage);
    } catch {
        /* sessionStorage can be unavailable in private modes. */
    }

    for (const storage of storages) {
        try {
            const raw = storage.getItem(PROTOTYPE_SESSION_KEY);

            if (!raw) {
                continue;
            }

            const parsed = JSON.parse(raw);

            if (parsed && typeof parsed === "object" && typeof parsed.email === "string") {
                return parsed;
            }
        } catch {
            /* Try the next storage; a malformed marker should not break login. */
        }
    }

    return null;
}

export function clearPrototypeSession() {
    try {
        window.localStorage.removeItem(PROTOTYPE_SESSION_KEY);
    } catch {
        /* Storage can be unavailable in private modes; nothing to clear. */
    }

    try {
        window.sessionStorage.removeItem(PROTOTYPE_SESSION_KEY);
    } catch {
        /* Storage can be unavailable in private modes; nothing to clear. */
    }
}
