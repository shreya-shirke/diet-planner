
const form = document.getElementById("routineForm");
const routineList = document.getElementById("routineList");
const activityCount = document.getElementById("activityCount");
const submitBtn = document.getElementById("submitBtn");

const activityInput = document.getElementById("activity");
const categoryInput = document.getElementById("category");
const timeInput = document.getElementById("time");
const durationInput = document.getElementById("duration");
const descriptionInput = document.getElementById("description");

const storageKey = "dietDailyRoutine";

let routines = JSON.parse(localStorage.getItem(storageKey)) || [];
let editId = null;

function saveRoutines() {
    localStorage.setItem(storageKey, JSON.stringify(routines));
}

function formatTime(time) {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function renderRoutines() {
    routineList.innerHTML = "";

    const sortedRoutines = [...routines].sort((a, b) =>
        a.time.localeCompare(b.time)
    );

    activityCount.textContent =
        `${routines.length} ${routines.length === 1 ? "Activity" : "Activities"}`;

    if (sortedRoutines.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-message";
        empty.textContent = "No activities added yet. Start planning your day!";
        routineList.appendChild(empty);
        return;
    }

    sortedRoutines.forEach(item => {
        const card = document.createElement("div");
        card.className = "routine-item";

        const time = document.createElement("div");
        time.className = "activity-time";
        time.textContent = formatTime(item.time);

        const details = document.createElement("div");
        details.className = "activity-details";

        const title = document.createElement("h3");
        title.textContent = item.activity;

        const description = document.createElement("p");
        description.textContent =
            `${item.duration} minutes${item.description ? " · " + item.description : ""}`;

        const category = document.createElement("span");
        category.className = "activity-category";
        category.textContent = item.category;

        details.append(title, description, category);

        const actions = document.createElement("div");
        actions.className = "item-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            activityInput.value = item.activity;
            categoryInput.value = item.category;
            timeInput.value = item.time;
            durationInput.value = item.duration;
            descriptionInput.value = item.description;

            editId = item.id;
            submitBtn.textContent = "Update Activity";

            activityInput.focus();
            form.scrollIntoView({ behavior: "smooth" });
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            routines = routines.filter(routine => routine.id !== item.id);

            if (editId === item.id) {
                resetForm();
            }

            saveRoutines();
            renderRoutines();
        });

        actions.append(editButton, deleteButton);
        card.append(time, details, actions);
        routineList.appendChild(card);
    });
}

function resetForm() {
    form.reset();
    editId = null;
    submitBtn.textContent = "+ Add Activity";
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const activity = activityInput.value.trim();

    if (!activity) {
        alert("Please enter an activity name.");
        return;
    }

    const routineData = {
        id: editId || Date.now(),
        activity: activity,
        category: categoryInput.value,
        time: timeInput.value,
        duration: Number(durationInput.value),
        description: descriptionInput.value.trim()
    };

    if (editId !== null) {
        routines = routines.map(item =>
            item.id === editId ? routineData : item
        );
    } else {
        routines.push(routineData);
    }

    saveRoutines();
    resetForm();
    renderRoutines();
});

renderRoutines();
