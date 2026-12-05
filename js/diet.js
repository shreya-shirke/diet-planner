
const mealForm = document.getElementById("mealForm");
const mealType = document.getElementById("mealType");
const foodName = document.getElementById("foodName");
const mealTime = document.getElementById("mealTime");
const mealNotes = document.getElementById("mealNotes");

const mealList = document.getElementById("mealList");
const emptyMessage = document.getElementById("emptyMessage");
const mealCount = document.getElementById("mealCount");

const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

const todayDate = document.getElementById("todayDate");

let meals = JSON.parse(localStorage.getItem("dietPlannerMeals") || "[]");
let editingId = null;

todayDate.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

function saveMeals() {
    localStorage.setItem("dietPlannerMeals", JSON.stringify(meals));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

function displayMeals() {

    mealList.innerHTML = "";

    const sortedMeals = [...meals].sort((a, b) =>
        a.time.localeCompare(b.time)
    );

    mealCount.textContent = `${meals.length} Meals`;

    emptyMessage.hidden = meals.length !== 0;
    mealList.hidden = meals.length === 0;

    sortedMeals.forEach(function(meal) {

        const item = document.createElement("div");
        item.className = "meal-item";

        item.innerHTML = `
            <div class="meal-info">
                <span class="meal-type">${escapeHTML(meal.type)}</span>
                <h3>${escapeHTML(meal.name)}</h3>
                <p>${escapeHTML(meal.notes || "No additional notes")}</p>
                <div class="meal-time">🕒 ${escapeHTML(meal.time)}</div>
            </div>

            <div class="meal-actions">
                <button class="edit-btn" data-action="edit" data-id="${meal.id}">
                    Edit
                </button>
                <button class="delete-btn" data-action="delete" data-id="${meal.id}">
                    Delete
                </button>
            </div>
        `;

        mealList.appendChild(item);
    });
}

mealForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const meal = {
        id: editingId || Date.now().toString(),
        type: mealType.value,
        name: foodName.value.trim(),
        time: mealTime.value,
        notes: mealNotes.value.trim()
    };

    if (!meal.name) {
        alert("Please enter a food name.");
        return;
    }

    if (editingId) {
        meals = meals.map(function(item) {
            return item.id === editingId ? meal : item;
        });
    } else {
        meals.push(meal);
    }

    saveMeals();
    displayMeals();
    resetForm();
});

mealList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {

        const meal = meals.find(item => item.id === id);

        if (!meal) return;

        editingId = id;

        mealType.value = meal.type;
        foodName.value = meal.name;
        mealTime.value = meal.time;
        mealNotes.value = meal.notes;

        formTitle.textContent = "Edit Your Meal";
        submitBtn.textContent = "Save Changes";
        cancelBtn.hidden = false;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    if (action === "delete") {

        const confirmed = confirm("Are you sure you want to delete this meal?");

        if (!confirmed) return;

        meals = meals.filter(item => item.id !== id);

        saveMeals();
        displayMeals();

        if (editingId === id) {
            resetForm();
        }
    }
});

function resetForm() {

    mealForm.reset();
    editingId = null;

    formTitle.textContent = "Add Your Meal";
    submitBtn.textContent = "+ Add Meal";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", resetForm);

displayMeals();
