let closeOpenFilterMenu = null;

export function enhanceFilterSelect(select) {
    const label = select.labels?.[0];

    if (!label) {
        throw new Error(`Could not find a label for select #${select.id}.`);
    }

    if (!label.id) {
        label.id = `${select.id}-label`;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "filter-select";

    const trigger = document.createElement("div");
    trigger.id = `${select.id}-combobox`;
    trigger.className = "filter-select-trigger";
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", `${select.id}-listbox`);
    trigger.setAttribute("aria-autocomplete", "none");
    trigger.setAttribute("aria-labelledby", `${label.id} ${select.id}-value`);
    trigger.tabIndex = 0;

    const value = document.createElement("span");
    value.id = `${select.id}-value`;
    value.className = "filter-select-value";

    const arrow = document.createElement("span");
    arrow.className = "material-symbols-rounded filter-select-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "arrow_drop_down";
    trigger.append(value, arrow);

    const listbox = document.createElement("div");
    listbox.id = `${select.id}-listbox`;
    listbox.className = "filter-select-listbox";
    listbox.setAttribute("role", "listbox");
    listbox.setAttribute("aria-labelledby", label.id);
    listbox.hidden = true;

    select.before(wrapper);
    wrapper.append(trigger, listbox, select);
    select.classList.add("filter-select-native");
    select.hidden = true;
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    let optionElements = [];
    let activeIndex = -1;
    let isOpen = false;
    let typeahead = "";
    let typeaheadTimer = 0;

    function isEnabled(index) {
        return index >= 0 &&
            index < select.options.length &&
            !select.options[index].disabled;
    }

    function findEnabledIndex(start, direction = 1) {
        const length = select.options.length;
        if (!length) {
            return -1;
        }

        for (let offset = 0; offset < length; offset += 1) {
            const index = (start + direction * offset + length) % length;
            if (isEnabled(index)) {
                return index;
            }
        }

        return -1;
    }

    function updateActiveOption() {
        optionElements.forEach((option, index) => {
            option.classList.toggle("is-active", index === activeIndex);
        });

        const activeOption = optionElements[activeIndex];
        if (activeOption) {
            trigger.setAttribute("aria-activedescendant", activeOption.id);
            activeOption.scrollIntoView({ block: "nearest" });
        } else {
            trigger.removeAttribute("aria-activedescendant");
        }
    }

    function updateSelection() {
        const selectedOption = select.options[select.selectedIndex];
        if (selectedOption?.getAttribute("translate") === "no") {
            value.setAttribute("translate", "no");
        } else {
            value.removeAttribute("translate");
        }
        value.textContent = selectedOption ? selectedOption.label : "";

        optionElements.forEach((option, index) => {
            option.setAttribute("aria-selected", String(index === select.selectedIndex));
        });

        const disabled = select.disabled;
        trigger.setAttribute("aria-disabled", String(disabled));
        trigger.tabIndex = disabled ? -1 : 0;
        if (select.required) {
            trigger.setAttribute("aria-required", "true");
        } else {
            trigger.removeAttribute("aria-required");
        }
        const invalid = select.getAttribute("aria-invalid");
        if (invalid === null) {
            trigger.removeAttribute("aria-invalid");
        } else {
            trigger.setAttribute("aria-invalid", invalid);
        }
        const describedBy = select.getAttribute("aria-describedby");
        if (describedBy === null) {
            trigger.removeAttribute("aria-describedby");
        } else {
            trigger.setAttribute("aria-describedby", describedBy);
        }
        wrapper.classList.toggle("is-disabled", disabled);

        if (disabled && isOpen) {
            closeMenu();
        }
    }

    function renderOptions() {
        const wasOpen = isOpen;
        listbox.replaceChildren();
        optionElements = Array.from(select.options, (nativeOption, index) => {
            const option = document.createElement("div");
            option.id = `${select.id}-option-${index}`;
            option.className = "filter-select-option";
            option.setAttribute("role", "option");
            option.setAttribute("aria-selected", String(index === select.selectedIndex));
            option.dataset.index = String(index);

            const optionLabel = document.createElement("span");
            optionLabel.className = "filter-select-option-label";
            if (nativeOption.getAttribute("translate") === "no") {
                optionLabel.setAttribute("translate", "no");
            }
            optionLabel.textContent = nativeOption.label;

            const check = document.createElement("span");
            check.className = "material-symbols-rounded filter-select-check";
            check.setAttribute("aria-hidden", "true");
            check.textContent = "check";
            option.append(optionLabel, check);

            if (nativeOption.disabled) {
                option.setAttribute("aria-disabled", "true");
            }

            listbox.append(option);
            return option;
        });

        updateSelection();

        if (wasOpen) {
            activeIndex = findEnabledIndex(
                isEnabled(select.selectedIndex) ? select.selectedIndex : 0
            );
            updateActiveOption();
        }
    }

    function closeMenu(restoreFocus = false) {
        if (!isOpen) {
            return;
        }

        isOpen = false;
        listbox.hidden = true;
        wrapper.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
        trigger.removeAttribute("aria-activedescendant");
        activeIndex = -1;
        document.removeEventListener("pointerdown", closeOnOutsidePointer);

        if (closeOpenFilterMenu === closeMenu) {
            closeOpenFilterMenu = null;
        }
        if (restoreFocus) {
            trigger.focus();
        }
    }

    function closeOnOutsidePointer(event) {
        if (!wrapper.contains(event.target)) {
            closeMenu();
        }
    }

    function setActiveOption(index) {
        if (!isEnabled(index)) {
            return;
        }
        activeIndex = index;
        updateActiveOption();
    }

    function openMenu() {
        if (select.disabled || !select.options.length) {
            return;
        }
        if (closeOpenFilterMenu && closeOpenFilterMenu !== closeMenu) {
            closeOpenFilterMenu();
        }

        isOpen = true;
        listbox.hidden = false;
        wrapper.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        activeIndex = findEnabledIndex(
            isEnabled(select.selectedIndex) ? select.selectedIndex : 0
        );
        closeOpenFilterMenu = closeMenu;
        document.addEventListener("pointerdown", closeOnOutsidePointer);
        updateActiveOption();
        trigger.focus();
    }

    function chooseOption(index) {
        if (!isEnabled(index)) {
            return;
        }

        select.selectedIndex = index;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        closeMenu(true);
    }

    function moveActiveOption(direction) {
        const start = activeIndex >= 0
            ? activeIndex + direction
            : select.selectedIndex;
        setActiveOption(findEnabledIndex(start, direction));
    }

    function moveToBoundary(direction) {
        const start = direction > 0 ? 0 : select.options.length - 1;
        setActiveOption(findEnabledIndex(start, direction));
    }

    function handleTypeahead(character) {
        typeahead += character.toLocaleLowerCase();
        window.clearTimeout(typeaheadTimer);
        typeaheadTimer = window.setTimeout(() => {
            typeahead = "";
        }, 700);

        const start = activeIndex >= 0 ? activeIndex : select.selectedIndex;
        for (let offset = 1; offset <= select.options.length; offset += 1) {
            const index = (Math.max(start, -1) + offset) % select.options.length;
            const option = select.options[index];
            if (
                !option.disabled &&
                option.label.toLocaleLowerCase().startsWith(typeahead)
            ) {
                if (!isOpen) {
                    openMenu();
                }
                setActiveOption(index);
                return;
            }
        }
    }

    trigger.addEventListener("click", () => {
        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    trigger.addEventListener("keydown", event => {
        if (event.key === "Escape" && isOpen) {
            event.preventDefault();
            closeMenu(true);
        } else if (event.key === "Tab" && isOpen) {
            closeMenu();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (isOpen) {
                moveActiveOption(event.key === "ArrowDown" ? 1 : -1);
            } else {
                openMenu();
            }
        } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            if (!isOpen) {
                openMenu();
            }
            moveToBoundary(event.key === "Home" ? 1 : -1);
        } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (isOpen) {
                chooseOption(activeIndex);
            } else {
                openMenu();
            }
        } else if (
            event.key.length === 1 &&
            !event.ctrlKey &&
            !event.altKey &&
            !event.metaKey
        ) {
            handleTypeahead(event.key);
        }
    });

    listbox.addEventListener("pointermove", event => {
        const option = event.target.closest("[role='option']");
        if (option && listbox.contains(option)) {
            setActiveOption(Number(option.dataset.index));
        }
    });

    listbox.addEventListener("pointerdown", event => {
        if (event.target.closest("[role='option']")) {
            event.preventDefault();
        }
    });

    listbox.addEventListener("click", event => {
        const option = event.target.closest("[role='option']");
        if (option && listbox.contains(option)) {
            chooseOption(Number(option.dataset.index));
        }
    });

    label.addEventListener("click", event => {
        if (wrapper.contains(event.target)) {
            event.preventDefault();
            return;
        }
        event.preventDefault();
        if (!select.disabled) {
            openMenu();
        }
    });

    select.addEventListener("change", () => {
        if (select.validity.valid) {
            select.removeAttribute("aria-invalid");
        }
        updateSelection();
    });

    const optionsObserver = new MutationObserver(renderOptions);
    optionsObserver.observe(select, {
        attributes: true,
        attributeFilter: ["aria-describedby", "aria-invalid", "disabled", "required"],
        childList: true,
        subtree: true
    });

    renderOptions();
    return updateSelection;
}
