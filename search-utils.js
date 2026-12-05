const SUPPORTED_MEDIA_TYPES = new Set(["movie", "tv"]);

function normalizeExactTitle(value) {
    return typeof value === "string"
        ? value.normalize("NFKC").toLowerCase().trim().replace(/\s+/g, " ")
        : "";
}

export function normalizeSearchText(value) {
    return typeof value === "string"
        ? value.normalize("NFKD")
            .replace(/\p{M}+/gu, "")
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, " ")
            .trim()
            .replace(/\s+/g, " ")
        : "";
}

function addAlternativeTitles(titles, value) {
    if (typeof value === "string") {
        titles.push(value);
        return;
    }

    if (Array.isArray(value)) {
        value.forEach(item => addAlternativeTitles(titles, item));
        return;
    }

    if (!value || typeof value !== "object") {
        return;
    }

    if (typeof value.title === "string") {
        titles.push(value.title);
    } else if (typeof value.name === "string") {
        titles.push(value.name);
    }

    addAlternativeTitles(titles, value.titles);
    addAlternativeTitles(titles, value.results);
}

function getSearchableTitles(media) {
    const titles = [
        media.title,
        media.name,
        media.original_title,
        media.original_name
    ];

    addAlternativeTitles(titles, media.alternative_titles);
    addAlternativeTitles(titles, media.alternativeTitles);
    addAlternativeTitles(titles, media.also_known_as);
    addAlternativeTitles(titles, media.alsoKnownAs);

    return [...new Set(titles.filter(title => typeof title === "string" && title.trim()))];
}

function editDistance(left, right, limit) {
    if (Math.abs(left.length - right.length) > limit) {
        return Infinity;
    }

    let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
        const current = [leftIndex];
        for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
            const substitutionCost = left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;
            current[rightIndex] = Math.min(
                current[rightIndex - 1] + 1,
                previous[rightIndex] + 1,
                previous[rightIndex - 1] + substitutionCost
            );
        }
        previous = current;
    }

    return previous[right.length] <= limit ? previous[right.length] : Infinity;
}

function fuzzyTitleDistance(query, title) {
    if (query.length < 5) {
        return Infinity;
    }

    const maxDistance = Math.max(1, Math.floor(query.length * 0.2));
    const queryWords = query.split(" ");
    const titleWords = title.split(" ");
    const comparisons = [title];

    if (queryWords.length === 1) {
        const minLength = Math.max(1, query.length - maxDistance);
        const maxLength = query.length + maxDistance;
        for (const word of titleWords) {
            for (let length = minLength; length <= Math.min(word.length, maxLength); length += 1) {
                comparisons.push(word.slice(0, length));
            }
        }
    } else {
        for (let start = 0; start <= titleWords.length - queryWords.length; start += 1) {
            comparisons.push(titleWords.slice(start, start + queryWords.length).join(" "));
        }
    }

    let bestDistance = Infinity;
    for (const comparison of comparisons) {
        const distance = editDistance(query, comparison, maxDistance);
        const similarity = 1 - distance / Math.max(query.length, comparison.length);
        if (similarity >= 0.8 && distance < bestDistance) {
            bestDistance = distance;
        }
    }

    return bestDistance;
}

function getTitleMatch(queryExact, queryNormalized, title) {
    const exactTitle = normalizeExactTitle(title);
    const normalizedTitle = normalizeSearchText(title);
    if (!normalizedTitle) {
        return null;
    }

    if (exactTitle === queryExact) {
        return { rank: 0, distance: 0 };
    }
    if (normalizedTitle === queryNormalized) {
        return { rank: 1, distance: 0 };
    }
    if (queryNormalized.length >= 3 && normalizedTitle.includes(queryNormalized)) {
        return { rank: 2, distance: 0 };
    }

    const distance = fuzzyTitleDistance(queryNormalized, normalizedTitle);
    return Number.isFinite(distance) ? { rank: 3, distance } : null;
}

function compareMatches(left, right) {
    return left.rank - right.rank || left.distance - right.distance;
}

export function rankSearchResults(results, query) {
    const queryExact = normalizeExactTitle(query);
    const queryNormalized = normalizeSearchText(query);
    if (!queryExact || !queryNormalized || !Array.isArray(results)) {
        return [];
    }

    const ranked = new Map();
    results.forEach((media, index) => {
        if (
            !media ||
            !SUPPORTED_MEDIA_TYPES.has(media.media_type) ||
            media.id === undefined ||
            media.id === null
        ) {
            return;
        }

        let bestMatch = null;
        for (const title of getSearchableTitles(media)) {
            const match = getTitleMatch(queryExact, queryNormalized, title);
            if (match && (!bestMatch || compareMatches(match, bestMatch) < 0)) {
                bestMatch = match;
            }
        }
        if (!bestMatch) {
            return;
        }

        const key = `${media.media_type}:${media.id}`;
        const previous = ranked.get(key);
        if (!previous || compareMatches(bestMatch, previous) < 0) {
            ranked.set(key, { media, ...bestMatch, index });
        }
    });

    return [...ranked.values()]
        .sort((left, right) => compareMatches(left, right) || left.index - right.index)
        .map(({ media, rank, distance }) => ({ media, rank, distance }));
}

export function getTypoRecoveryQuery(query) {
    const longestWord = normalizeSearchText(query)
        .split(" ")
        .filter(word => word.length >= 6)
        .sort((left, right) => right.length - left.length)[0];

    if (!longestWord) {
        return "";
    }

    const prefixLength = Math.min(
        longestWord.length - 1,
        Math.max(4, Math.ceil(longestWord.length * 0.6))
    );
    return longestWord.slice(0, prefixLength);
}
