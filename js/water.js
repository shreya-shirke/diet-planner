
const addWaterBtn = document.getElementById("addWaterBtn");
const removeWaterBtn = document.getElementById("removeWaterBtn");

const increaseGoal = document.getElementById("increaseGoal");
const decreaseGoal = document.getElementById("decreaseGoal");

const percentage = document.getElementById("percentage");
const glassCount = document.getElementById("glassCount");
const progressMessage = document.getElementById("progressMessage");
const progressFill = document.getElementById("progressFill");
const progressCircle = document.getElementById("progressCircle");
const remainingText = document.getElementById("remainingText");
const goalValue = document.getElementById("goalValue");
const todayDate = document.getElementById("todayDate");

const today = new Date().toLocaleDateString("en-CA");

let savedData = JSON.parse(localStorage.getItem("dietWaterTracker") || "null");

let waterData;

if (savedData && savedData.date === today) {
    waterData = savedData;
} else {
    waterData = {
        date: today,
        glasses: 0,
        goal: savedData ? savedData.goal : 8
    };
}

function saveData() {
    localStorage.setItem("dietWaterTracker", JSON.stringify(waterData));
}

function updateTracker() {

    const glasses = waterData.glasses;
    const goal = waterData.goal;

    const progress = Math.min((glasses / goal) * 100, 100);
    const degrees = progress * 3.6;

    percentage.textContent = Math.round(progress) + "%";
    glassCount.textContent = `${glasses} / ${goal} Glasses`;
    goalValue.textContent = goal;

    progressFill.style.width = progress + "%";

    progressCircle.style.background = `
        conic-gradient(
            var(--mint) ${degrees}deg,
            #43515D ${degrees}deg
        )
    `;

    const remaining = Math.max(goal - glasses, 0);

    remainingText.textContent =
        remaining === 0
            ? "Your daily goal is completed!"
            : `${remaining} glasses remaining today`;

    if (glasses === 0) {
        progressMessage.textContent = "Start your hydration journey!";
    } else if (glasses < goal) {
        progressMessage.textContent = "Great start! Keep drinking water.";
    } else {
        progressMessage.textContent = "Amazing! Daily goal completed.";
    }

    addWaterBtn.disabled = glasses >= 30;
    removeWaterBtn.disabled = glasses <= 0;

    addWaterBtn.style.opacity = glasses >= 30 ? "0.5" : "1";
    removeWaterBtn.style.opacity = glasses <= 0 ? "0.5" : "1";

    saveData();
}

todayDate.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

addWaterBtn.addEventListener("click", function() {

    if (waterData.glasses < 30) {
        waterData.glasses++;
        updateTracker();
    }
});

removeWaterBtn.addEventListener("click", function() {

    if (waterData.glasses > 0) {
        waterData.glasses--;
        updateTracker();
    }
});

increaseGoal.addEventListener("click", function() {

    if (waterData.goal < 30) {
        waterData.goal++;
        updateTracker();
    }
});

decreaseGoal.addEventListener("click", function() {

    if (waterData.goal > 1) {
        waterData.goal--;
        updateTracker();
    }
});

updateTracker();
