
const $ = selector => document.querySelector(selector);

// MOBILE NAVIGATION

const menuToggle = $("#menuToggle");
const navMenu = $("#navMenu");

menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("open");
});

document.querySelectorAll("#navMenu a").forEach(link => {
    link.addEventListener("click", () => {
        navMenu.classList.remove("open");
    });
});

// DESTINATION FILTER

let activeFilter = "all";

function filterDestinations() {

    const search = $("#destinationSearch")
        .value.trim().toLowerCase();

    let count = 0;

    document.querySelectorAll(".destination-card")
        .forEach(card => {

            const categoryMatch =
                activeFilter === "all" ||
                card.dataset.category === activeFilter;

            const searchMatch =
                !search ||
                card.dataset.name.includes(search);

            card.hidden = !(categoryMatch && searchMatch);

            if (!card.hidden) count++;
        });

    $("#resultMessage").textContent =
        count
            ? `${count} destination(s) found.`
            : "No destinations found. Try another search.";
}

function searchPlaces() {

    activeFilter = $("#styleSearch").value;

    document.querySelectorAll(".filter").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === activeFilter
        );
    });

    filterDestinations();

    $("#explore").scrollIntoView({
        behavior: "smooth"
    });
}

document.querySelectorAll(".filter").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".filter")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        activeFilter = button.dataset.filter;

        filterDestinations();
    });
});

$("#destinationSearch").addEventListener("keydown", event => {
    if (event.key === "Enter") searchPlaces();
});

// SAVE DESTINATIONS

document.querySelectorAll(".save-btn").forEach(button => {

    button.addEventListener("click", () => {

        button.classList.toggle("saved");

        button.textContent =
            button.classList.contains("saved") ? "♥" : "♡";

        showToast(
            button.classList.contains("saved")
                ? "Destination added to your shortlist!"
                : "Destination removed."
        );
    });
});

// BUDGET CALCULATOR

function money(amount) {
    return "₹" + Math.round(amount).toLocaleString("en-IN");
}

function calculateBudget() {

    const people = +$("#people").value;
    const days = +$("#days").value;
    const stay = +$("#stay").value;
    const daily = +$("#daily").value;

    const stayTotal = people * days * stay;
    const dailyTotal = people * days * daily;

    $("#peopleValue").textContent = people;
    $("#daysValue").textContent = days;

    $("#stayValue").textContent = money(stay);
    $("#dailyValue").textContent = money(daily);

    $("#stayTotal").textContent = money(stayTotal);
    $("#dailyTotal").textContent = money(dailyTotal);

    $("#totalBudget").textContent =
        money(stayTotal + dailyTotal);
}

["people", "days", "stay", "daily"].forEach(id => {

    $("#" + id).addEventListener(
        "input",
        calculateBudget
    );

});

calculateBudget();

// TRIP PLANNER

$("#plannerForm").addEventListener("submit", event => {

    event.preventDefault();

    const destination =
        $("#planDestination").value.trim();

    const days = +$("#planDays").value;
    const style = $("#planStyle").value;

    if (!destination) return;

    const suggestions = {

        Balanced: [
            "Arrive and explore nearby attractions.",
            "Visit popular places and enjoy local food.",
            "Explore surrounding areas and relax."
        ],

        Adventure: [
            "Explore the destination and nearby trails.",
            "Enjoy an outdoor adventure activity.",
            "Discover scenic routes and viewpoints."
        ],

        Relaxed: [
            "Arrive and enjoy a peaceful evening.",
            "Explore local cafés and attractions.",
            "Enjoy a relaxed final morning."
        ],

        Culture: [
            "Explore historical landmarks.",
            "Discover local culture and traditional food.",
            "Visit museums and heritage locations."
        ]

    };

    const activities = suggestions[style];

    let itinerary = "";

    for (let i = 0; i < days; i++) {

        itinerary += `
            <p>
                <strong>Day ${i + 1}:</strong>
                ${activities[i % activities.length]}
            </p>
        `;
    }

    $("#itineraryOutput").innerHTML = `

        <div class="itinerary-box">

            <h3>${escapeHTML(destination)} Trip Plan</h3>

            ${itinerary}

            <p>
                These are sample suggestions.
                Check local opening times and travel conditions
                before your journey.
            </p>

            <button id="savePlan">
                + Save This Trip
            </button>

        </div>
    `;

    $("#savePlan").addEventListener("click", () => {

        saveTrip(destination, days, style);

    });

});

// MY TRIPS - LOCAL STORAGE

function getTrips() {

    try {
        return JSON.parse(
            localStorage.getItem("triplyTrips") || "[]"
        );
    } catch {
        return [];
    }
}

function saveTrip(destination, days, style) {

    const trips = getTrips();

    const exists = trips.some(
        trip => trip.destination.toLowerCase() ===
                destination.toLowerCase()
    );

    if (exists) {
        showToast("This trip is already saved!");
        return;
    }

    trips.push({
        destination,
        days,
        style,
        date: new Date().toLocaleDateString("en-IN")
    });

    localStorage.setItem(
        "triplyTrips",
        JSON.stringify(trips)
    );

    renderTrips();

    showToast("Your trip has been saved!");
}

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function renderTrips() {

    const trips = getTrips();
    const container = $("#savedTrips");

    if (trips.length === 0) {

        container.innerHTML =
            "<p>No saved trips yet. Generate an itinerary to get started.</p>";

        return;
    }

    container.innerHTML = trips.map((trip, index) => `

        <div class="saved-trip">

            <div>
                <strong>${escapeHTML(trip.destination)}</strong>

                <small>
                    ${trip.days} Days · ${escapeHTML(trip.style)}
                </small>
            </div>

            <button
                class="remove-trip"
                data-index="${index}"
                aria-label="Remove trip">
                ×
            </button>

        </div>

    `).join("");

    document.querySelectorAll(".remove-trip").forEach(button => {

        button.addEventListener("click", () => {

            const updatedTrips = getTrips();

            updatedTrips.splice(+button.dataset.index, 1);

            localStorage.setItem(
                "triplyTrips",
                JSON.stringify(updatedTrips)
            );

            renderTrips();

            showToast("Trip removed successfully.");
        });

    });
}

// NOTIFICATIONS

let toastTimer;

function showToast(message) {

    const toast = $("#toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// INITIALIZE

renderTrips();
