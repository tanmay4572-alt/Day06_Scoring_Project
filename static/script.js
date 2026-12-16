
const form = document.getElementById("businessForm");
const results = document.getElementById("results");
const emptyState = document.getElementById("emptyState");
const errorMessage = document.getElementById("errorMessage");
const submitButton = document.getElementById("submitButton");

const labels = {
    industry: "Industry Match",
    product: "Product / Service Match",
    geography: "Geographic Match",
    contact: "Contact Availability"
};

const maximums = {
    industry: 40,
    product: 30,
    geography: 20,
    contact: 10
};

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    errorMessage.hidden = true;

    const productService = document.querySelector(
        'input[name="product_service"]:checked'
    );

    const geography = document.querySelector(
        'input[name="geography_matched"]:checked'
    );

    if (!productService || !geography) {
        showError("Please complete all required selections.");
        return;
    }

    const payload = {
        business_name: document.getElementById("business_name").value.trim(),
        industry_text: document.getElementById("industry_text").value.trim(),
        product_service: productService.value,
        location: document.getElementById("location").value.trim(),
        geography_matched: geography.value === "true",
        contact: document.getElementById("contact").value.trim()
    };

    submitButton.disabled = true;
    submitButton.textContent = "Calculating...";

    try {
        const response = await fetch("/api/score", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Scoring failed.");
        }

        displayResults(data);

    } catch (error) {
        showError(error.message);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Generate Business Assessment →";
    }
});

function displayResults(data) {
    emptyState.hidden = true;
    results.hidden = false;

    document.getElementById("scoreValue").textContent = data.score;
    document.getElementById("resultName").textContent = data.business_name;

    document.getElementById("resultMeta").textContent =
        `${data.industry} · ${data.product_service} · ${data.location}`;

    const assessment = document.getElementById("assessment");
    assessment.textContent = data.lead_assessment;
    assessment.classList.toggle(
        "fail",
        data.lead_assessment === "FAIL"
    );

    document.getElementById("priority").textContent =
        data.lead_priority;

    const breakdown = document.getElementById("breakdown");
    breakdown.replaceChildren();

    Object.entries(data.component_reasons).forEach(([key, detail]) => {
        const max = maximums[key];

        const item = document.createElement("div");
        item.className = "breakdown-item";

        const top = document.createElement("div");
        top.className = "breakdown-top";

        const name = document.createElement("span");
        name.textContent = labels[key] || key;

        const points = document.createElement("strong");
        points.textContent = `${detail.points} / ${max}`;

        top.append(name, points);

        const track = document.createElement("div");
        track.className = "progress-track";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = `${max ? detail.points / max * 100 : 0}%`;

        track.appendChild(fill);

        const reason = document.createElement("p");
        reason.className = "reason";
        reason.textContent = detail.reason;

        item.append(top, track, reason);
        breakdown.appendChild(item);
    });

    document.getElementById("results").scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

document.getElementById("resetButton").addEventListener("click", () => {
    form.reset();
    results.hidden = true;
    emptyState.hidden = false;
    errorMessage.hidden = true;
});
