
function readStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        return fallback;
    }
}

function getTodayName() {
    return new Date().toLocaleDateString("en-US", {
        weekday: "long"
    });
}

function showEmpty(container, message) {
    const empty = document.createElement("div");
    empty.className = "empty-message";
    empty.textContent = message;
    container.appendChild(empty);
}

function addListItem(container, icon, title, subtitle) {
    const item = document.createElement("div");
    item.className = "list-item";

    const iconBox = document.createElement("div");
    iconBox.className = "list-icon";
    iconBox.textContent = icon;

    const info = document.createElement("div");
    info.className = "list-info";

    const name = document.createElement("strong");
    name.textContent = title;

    const detail = document.createElement("span");
    detail.textContent = subtitle;

    info.append(name, detail);
    item.append(iconBox, info);
    container.appendChild(item);
}

// Date
const today = new Date();

document.getElementById("currentDate").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Read saved data
const dailyMeals = readStorage("dietPlannerMeals", []);
const waterData = readStorage("dietWaterTracker", {});
const weeklyData = readStorage("dietWeeklyPlanner", {});
const routines = readStorage("dietDailyRoutine", []);

// Helper: get meal name from supported field names
function getMealName(meal) {
    if (typeof meal === "string") return meal;

    return meal.food ||
        meal.foodName ||
        meal.name ||
        meal.meal ||
        meal.item ||
        "Meal";
}

function getMealTime(meal) {
    if (typeof meal === "string") return "";

    return meal.time || "";
}

// Daily Diet Entries
const dailyMealCount = Array.isArray(dailyMeals)
    ? dailyMeals.length
    : Object.values(dailyMeals).reduce((count, value) => {
        return count + (Array.isArray(value) ? value.length : 0);
    }, 0);

document.getElementById("dailyMealCount").textContent = dailyMealCount;

// Today's Weekly Meals
const todayName = getTodayName();
const todayMeals = weeklyData[todayName] || {};

const weeklyMealList = document.getElementById("weeklyMealList");

let weeklyCount = 0;

Object.entries(todayMeals).forEach(([type, meals]) => {
    if (!Array.isArray(meals)) return;

    meals.forEach(meal => {
        weeklyCount++;

        const time = getMealTime(meal);
        const subtitle = time ? `${type} · ${time}` : type;

        addListItem(
            weeklyMealList,
            "🍽️",
            getMealName(meal),
            subtitle
        );
    });
});

document.getElementById("weeklyMealCount").textContent = weeklyCount;

if (weeklyCount === 0) {
    showEmpty(weeklyMealList, "No weekly meals planned for today. Add meals in your Weekly Planner.");
}

// Water Tracker
const glasses = Number(waterData.glasses) || 0;
const goal = Math.max(1, Number(waterData.goal) || 8);

const waterPercent = Math.min(
    100,
    Math.round((glasses / goal) * 100)
);

document.getElementById("waterProgress").textContent =
    `${glasses} / ${goal}`;

document.getElementById("waterPercentage").textContent =
    `${waterPercent}% of your daily goal`;

document.getElementById("waterCirclePercent").textContent =
    `${waterPercent}%`;

document.getElementById("waterCircle").style.background =
    `conic-gradient(#48A987 ${waterPercent}%, #E9EEE9 ${waterPercent}%)`;

const waterMessage = document.getElementById("waterMessage");

if (waterPercent >= 100) {
    waterMessage.textContent = "Great! You have reached your water goal.";
} else if (glasses > 0) {
    waterMessage.textContent = `Only ${Math.max(0, goal - glasses)} more glasses to reach your goal.`;
} else {
    waterMessage.textContent = "Start tracking your water intake.";
}

// Daily Activities
const routinePreview = document.getElementById("routinePreview");

const routineList = Array.isArray(routines)
    ? [...routines].sort((a, b) => (a.time || "").localeCompare(b.time || ""))
    : [];

document.getElementById("activityCount").textContent =
    routineList.length;

if (routineList.length === 0) {
    showEmpty(routinePreview, "No activities added yet. Create your Daily Routine.");
} else {
    routineList.slice(0, 5).forEach(activity => {
        const time = activity.time
            ? new Date(`2000-01-01T${activity.time}`).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            })
            : "Time not set";

        addListItem(
            routinePreview,
            "⏰",
            activity.activity || "Activity",
            `${time} · ${activity.duration || 0} minutes`
        );
    });
}
