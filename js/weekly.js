
const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
];

const mealTypes = [
    "Breakfast",
    "Lunch",
    "Evening Snacks",
    "Dinner"
];

const storageKey = "dietWeeklyPlanner";

let selectedDay = "Monday";
let weeklyData = JSON.parse(localStorage.getItem(storageKey)) || {};

const dayNavigation = document.getElementById("dayNavigation");
const mealSections = document.getElementById("mealSections");
const selectedDayTitle = document.getElementById("selectedDayTitle");
const mealCount = document.getElementById("mealCount");

function saveData() {
    localStorage.setItem(storageKey, JSON.stringify(weeklyData));
}

function renderDays() {
    dayNavigation.innerHTML = "";

    days.forEach(day => {
        const button = document.createElement("button");

        button.className =
            "day-btn" + (day === selectedDay ? " active" : "");

        button.textContent = day.slice(0, 3);

        button.addEventListener("click", () => {
            selectedDay = day;
            renderDays();
            renderMeals();
        });

        dayNavigation.appendChild(button);
    });
}

function renderMeals() {
    selectedDayTitle.textContent = selectedDay;
    mealSections.innerHTML = "";

    const currentMeals = weeklyData[selectedDay] || {};

    const totalMeals = mealTypes.reduce((total, type) => {
        return total + (currentMeals[type] ? currentMeals[type].length : 0);
    }, 0);

    mealCount.textContent = `${totalMeals} Meals Planned`;

    mealTypes.forEach(type => {
        const card = document.createElement("div");
        card.className = "meal-card";

        const heading = document.createElement("h3");
        heading.textContent = type;

        const foodInput = document.createElement("input");
        foodInput.className = "meal-input";
        foodInput.type = "text";
        foodInput.placeholder = "Enter food name";

        const timeInput = document.createElement("input");
        timeInput.className = "meal-input";
        timeInput.type = "time";

        const noteInput = document.createElement("input");
        noteInput.className = "meal-input";
        noteInput.type = "text";
        noteInput.placeholder = "Notes (optional)";

        const actions = document.createElement("div");
        actions.className = "meal-actions";

        const saveButton = document.createElement("button");
        saveButton.className = "save-btn";
        saveButton.textContent = "Add Meal";

        const clearButton = document.createElement("button");
        clearButton.className = "clear-btn";
        clearButton.textContent = "Clear";

        actions.append(saveButton, clearButton);

        const savedList = document.createElement("div");
        savedList.className = "saved-meal";

        function renderSavedMeals() {
            savedList.innerHTML = "";

            const entries = weeklyData[selectedDay]?.[type] || [];

            if (entries.length === 0) {
                savedList.textContent = "No meal added yet.";
                return;
            }

            entries.forEach((entry, index) => {
                const item = document.createElement("div");
                item.className = "meal-entry";

                const name = document.createElement("strong");
                name.textContent = entry.food;

                const time = document.createElement("div");
                time.className = "meal-time";
                time.textContent = entry.time ? `Time: ${entry.time}` : "Time not set";

                const note = document.createElement("p");
                note.textContent = entry.note || "";

                const entryActions = document.createElement("div");
                entryActions.className = "entry-actions";

                const editButton = document.createElement("button");
                editButton.className = "edit-btn";
                editButton.textContent = "Edit";

                editButton.addEventListener("click", () => {
                    foodInput.value = entry.food;
                    timeInput.value = entry.time;
                    noteInput.value = entry.note;
                    saveButton.textContent = "Update Meal";
                    saveButton.dataset.editIndex = index;
                    foodInput.focus();
                });

                const deleteButton = document.createElement("button");
                deleteButton.className = "delete-btn";
                deleteButton.textContent = "Delete";

                deleteButton.addEventListener("click", () => {
                    weeklyData[selectedDay][type].splice(index, 1);

                    if (weeklyData[selectedDay][type].length === 0) {
                        delete weeklyData[selectedDay][type];
                    }

                    saveData();
                    renderMeals();
                });

                entryActions.append(editButton, deleteButton);
                item.append(name, time, note, entryActions);
                savedList.appendChild(item);
            });
        }

        saveButton.addEventListener("click", () => {
            const food = foodInput.value.trim();

            if (!food) {
                alert("Please enter a food name.");
                foodInput.focus();
                return;
            }

            if (!weeklyData[selectedDay]) {
                weeklyData[selectedDay] = {};
            }

            if (!weeklyData[selectedDay][type]) {
                weeklyData[selectedDay][type] = [];
            }

            const editIndex = saveButton.dataset.editIndex;

            const meal = {
                food: food,
                time: timeInput.value,
                note: noteInput.value.trim()
            };

            if (editIndex !== undefined) {
                weeklyData[selectedDay][type][Number(editIndex)] = meal;
            } else {
                weeklyData[selectedDay][type].push(meal);
            }

            saveData();
            renderMeals();
        });

        clearButton.addEventListener("click", () => {
            foodInput.value = "";
            timeInput.value = "";
            noteInput.value = "";
            saveButton.textContent = "Add Meal";
            delete saveButton.dataset.editIndex;
        });

        card.append(
            heading,
            foodInput,
            timeInput,
            noteInput,
            actions,
            savedList
        );

        mealSections.appendChild(card);
        renderSavedMeals();
    });
}

renderDays();
renderMeals();
