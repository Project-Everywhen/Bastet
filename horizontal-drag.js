export function enableMouseDragScroll(row) {
    const track = row.querySelector(".media-track");

    let pointerId = null;
    let startX = 0;
    let latestX = 0;
    let startScrollLeft = 0;
    let maxScroll = 0;
    let dragging = false;
    let momentumFrame = 0;
    let suppressClickUntil = 0;
    let lastSamples = [];
    let lastFrameTime = 0;
    let velocity = 0;

    const MAX_RUBBER_BAND = 28;
    const RUBBER_RESISTANCE = 0.18;
    const FRICTION = 0.92;
    const EDGE_FRICTION = 0.72;
    const MIN_VELOCITY = 0.035;
    const MAX_VELOCITY = 2.2;

    function setRubberBand(value) {
        if (track) {
            track.style.transform = value
                ? `translate3d(${value}px, 0, 0)`
                : "";
            return;
        }

        if (value) {
            row.style.setProperty("--rubber-band", `${value}px`);
        } else {
            row.style.removeProperty("--rubber-band");
        }
    }

    function measureScrollRange() {
        maxScroll = Math.max(0, row.scrollWidth - row.clientWidth);
    }

    function samplePointer(x, time) {
        lastSamples.push({ x, time });
        lastSamples = lastSamples.filter(sample => time - sample.time <= 100);
        if (lastSamples.length > 6) lastSamples.shift();
    }

    function estimateVelocity() {
        if (lastSamples.length < 2) return 0;

        const first = lastSamples[0];
        const last = lastSamples[lastSamples.length - 1];
        const elapsed = last.time - first.time;
        if (elapsed <= 0) return 0;

        const estimate = -(last.x - first.x) / elapsed;
        return Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, estimate));
    }

    function updateDragPosition() {
        if (!dragging) return;

        const desiredScroll = startScrollLeft - (latestX - startX);

        if (desiredScroll < 0) {
            row.scrollLeft = 0;
            setRubberBand(Math.min(MAX_RUBBER_BAND, -desiredScroll * RUBBER_RESISTANCE));
        } else if (desiredScroll > maxScroll) {
            row.scrollLeft = maxScroll;
            setRubberBand(-Math.min(MAX_RUBBER_BAND, (desiredScroll - maxScroll) * RUBBER_RESISTANCE));
        } else {
            row.scrollLeft = desiredScroll;
            setRubberBand(0);
        }
    }

    function stopMomentum() {
        if (momentumFrame) cancelAnimationFrame(momentumFrame);
        momentumFrame = 0;
        lastFrameTime = 0;
        velocity = 0;
    }

    function animateMomentum(now) {
        momentumFrame = 0;

        if (!lastFrameTime) lastFrameTime = now;
        const deltaTime = Math.min(32, now - lastFrameTime);
        lastFrameTime = now;

        const max = Math.max(0, row.scrollWidth - row.clientWidth);
        const next = row.scrollLeft + velocity * deltaTime;

        if (next <= 0 || next >= max) {
            row.scrollLeft = Math.max(0, Math.min(max, next));
            velocity *= Math.pow(EDGE_FRICTION, deltaTime / 16.667);
        } else {
            row.scrollLeft = next;
            velocity *= Math.pow(FRICTION, deltaTime / 16.667);
        }

        if (Math.abs(velocity) >= MIN_VELOCITY) {
            momentumFrame = requestAnimationFrame(animateMomentum);
        } else {
            stopMomentum();
        }
    }

    row.addEventListener("keydown", event => {
        if (
            !["ArrowLeft", "ArrowRight"].includes(event.key) ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.target.closest("input, select, textarea") ||
            row.scrollWidth <= row.clientWidth
        ) {
            return;
        }

        event.preventDefault();
        const distance = Math.max(64, row.clientWidth * 0.8);
        const direction = event.key === "ArrowRight" ? 1 : -1;
        row.scrollLeft = Math.max(
            0,
            Math.min(row.scrollWidth - row.clientWidth, row.scrollLeft + direction * distance)
        );
    });

    row.addEventListener("pointerdown", event => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        if (event.target.closest("input, select, textarea")) return;

        stopMomentum();
        measureScrollRange();

        pointerId = event.pointerId;
        startX = latestX = event.clientX;
        startScrollLeft = row.scrollLeft;
        lastSamples = [];
        samplePointer(startX, performance.now());
        dragging = false;

        row.classList.remove("is-springing");
        setRubberBand(0);
    });

    row.addEventListener("pointermove", event => {
        if (event.pointerId !== pointerId) return;

        latestX = event.clientX;
        samplePointer(latestX, performance.now());

        if (!dragging && Math.abs(latestX - startX) < 4) return;

        if (!dragging) {
            dragging = true;
            row.classList.add("is-dragging");
            row.setPointerCapture(event.pointerId);
        }

        event.preventDefault();
        updateDragPosition();
    });

    function finishDrag(event) {
        if (event.pointerId !== pointerId) return;

        const wasDragging = dragging;
        const releaseVelocity = wasDragging
            ? (() => {
                latestX = event.clientX;
                samplePointer(latestX, performance.now());

                const desiredScroll = startScrollLeft - (latestX - startX);

                if (desiredScroll < 0) {
                    row.scrollLeft = 0;
                } else if (desiredScroll > maxScroll) {
                    row.scrollLeft = maxScroll;
                } else {
                    row.scrollLeft = desiredScroll;
                }

                return estimateVelocity();
            })()
            : 0;

        pointerId = null;
        dragging = false;
        row.classList.remove("is-dragging");

        if (wasDragging) {
            suppressClickUntil = performance.now() + 250;
            row.classList.add("is-springing");
            setRubberBand(0);
        }

        try {
            if (row.hasPointerCapture(event.pointerId)) {
                row.releasePointerCapture(event.pointerId);
            }
        } catch {
            // Pointer was already released.
        }

        if (wasDragging && Math.abs(releaseVelocity) >= MIN_VELOCITY) {
            velocity = releaseVelocity;
            lastFrameTime = 0;
            momentumFrame = requestAnimationFrame(animateMomentum);
        }
    }

    row.addEventListener("pointerup", finishDrag);
    row.addEventListener("pointercancel", finishDrag);

    row.addEventListener("click", event => {
        if (performance.now() < suppressClickUntil) {
            event.preventDefault();
            event.stopPropagation();
            suppressClickUntil = 0;
        }
    }, true);

    row.addEventListener("dragstart", event => event.preventDefault());

    (track || row).addEventListener("transitionend", event => {
        const springProperty = track ? "transform" : "translate";
        if (event.propertyName === springProperty && !dragging) {
            row.classList.remove("is-springing");
        }
    });
}
