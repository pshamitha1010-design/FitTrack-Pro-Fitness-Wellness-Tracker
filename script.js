
// =====================================
// FITTRACK PRO - CORE JAVASCRIPT
// =====================================

// Today's date
const today = new Date();
const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

document.getElementById("currentDate").textContent =
    today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// =====================================
// LOAD SAVED DATA
// =====================================

let fitnessData = JSON.parse(localStorage.getItem("fitTrackData")) || {
    steps: {},
    workouts: [],
    goal: 10000
};

let steps = fitnessData.steps[todayKey] || 0;
let goal = fitnessData.goal || 10000;
let workouts = fitnessData.workouts || [];

// =====================================
// SAVE DATA
// =====================================

function saveData() {
    fitnessData.steps[todayKey] = steps;
    fitnessData.goal = goal;
    fitnessData.workouts = workouts;

    localStorage.setItem("fitTrackData", JSON.stringify(fitnessData));
}

// =====================================
// SIDEBAR NAVIGATION
// =====================================

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");

navLinks.forEach(link => {
    link.addEventListener("click", function () {

        const targetPage = this.dataset.page;

        // Remove active class
        navLinks.forEach(item => item.classList.remove("active"));
        pages.forEach(page => page.classList.remove("active"));

        // Activate selected page
        this.classList.add("active");

        const selectedPage = document.getElementById(targetPage);

        if (selectedPage) {
            selectedPage.classList.add("active");
        }

        // Update page heading
        document.getElementById("pageTitle").textContent =
            this.textContent.replace(/^[^\w]+/, "").trim();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
});

// =====================================
// HELPER: CREATE SAFE TEXT ELEMENT
// =====================================

function createTextElement(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;

    if (className) {
        element.className = className;
    }

    return element;
}

// =====================================
// DASHBOARD STATISTICS
// =====================================

function updateDashboard() {

    const todaysWorkouts = workouts.filter(
        workout => workout.date === todayKey
    );

    const totalMinutes = todaysWorkouts.reduce(
        (sum, workout) => sum + workout.duration, 0
    );

    const totalCalories = todaysWorkouts.reduce(
        (sum, workout) => sum + workout.calories, 0
    );

    // Update statistics
    document.getElementById("dashSteps").textContent =
        steps.toLocaleString();

    document.getElementById("dashCalories").textContent =
        totalCalories.toLocaleString();

    document.getElementById("dashMinutes").textContent =
        totalMinutes;

    // Step progress
    const percentage = Math.min(
        Math.round((steps / goal) * 100), 100
    );

    document.getElementById("dashStepPercent").textContent =
        percentage + "%";

    document.getElementById("dashGoalText").textContent =
        `${steps.toLocaleString()} of ${goal.toLocaleString()} steps`;

    document.querySelector(".goal-circle").style.background =
        `conic-gradient(#16a477 ${percentage}%, #e7eee9 ${percentage}%)`;

    document.getElementById("dashWater").textContent = "0 ml";

    // Update progress bars
    document.getElementById("stepProgress").style.width =
        percentage + "%";

    document.getElementById("stepProgressText").textContent =
        percentage + "% completed";

    document.getElementById("goalProgress").style.width =
        percentage + "%";

    document.getElementById("goalProgressText").textContent =
        percentage + "% completed";

    // Update recent workouts
    displayRecentWorkouts();

    // Update charts
    updateActivityChart();

    saveData();
}

// =====================================
// STEP TRACKER
// =====================================

document.getElementById("stepButton").addEventListener("click", function () {

    const input = document.getElementById("stepInput");
    const value = Number(input.value);
    const message = document.getElementById("stepMessage");

    if (
        input.value.trim() === "" ||
        !Number.isInteger(value) ||
        value < 0
    ) {
        message.textContent = "Please enter a valid step count.";
        return;
    }

    steps = value;

    saveData();
    updateDashboard();

    message.textContent = "Your steps have been updated successfully!";

    input.value = "";
});

// =====================================
// WORKOUT LOGGER
// =====================================

document.getElementById("workoutButton").addEventListener("click", function () {

    const name = document.getElementById("workoutName").value.trim();
    const type = document.getElementById("workoutType").value;
    const duration = Number(
        document.getElementById("workoutDuration").value
    );
    const calories = Number(
        document.getElementById("workoutCalories").value
    );

    const message = document.getElementById("workoutMessage");

    if (!name || !type) {
        message.textContent = "Enter workout name and select a type.";
        return;
    }

    if (
        !Number.isInteger(duration) ||
        duration <= 0 ||
        !Number.isFinite(calories) ||
        calories < 0 ||
        document.getElementById("workoutCalories").value === ""
    ) {
        message.textContent = "Enter valid duration and calories.";
        return;
    }

    const workout = {
        id: Date.now(),
        name: name,
        type: type,
        duration: duration,
        calories: calories,
        date: todayKey
    };

    workouts.unshift(workout);

    saveData();
    updateDashboard();
    displayWorkoutHistory();

    message.textContent = "Workout added successfully!";

    document.getElementById("workoutName").value = "";
    document.getElementById("workoutType").value = "";
    document.getElementById("workoutDuration").value = "";
    document.getElementById("workoutCalories").value = "";
});

// =====================================
// DISPLAY WORKOUTS
// =====================================

function displayRecentWorkouts() {

    const container = document.getElementById("recentWorkouts");
    container.innerHTML = "";

    const recent = workouts
        .filter(workout => workout.date === todayKey)
        .slice(0, 4);

    if (recent.length === 0) {
        container.appendChild(
            createTextElement("p", "No workouts recorded yet.", "empty-message")
        );
        return;
    }

    recent.forEach(workout => {
        const item = createTextElement(
            "div",
            `${workout.name} | ${workout.duration} min | ${workout.calories} kcal`
        );

        container.appendChild(item);
    });
}

// =====================================
// WORKOUT HISTORY
// =====================================

function displayWorkoutHistory() {

    const list = document.getElementById("workoutList");
    const history = document.getElementById("historyList");

    list.innerHTML = "";
    history.innerHTML = "";

    if (workouts.length === 0) {
        list.appendChild(
            createTextElement("p", "No workouts added yet.", "empty-message")
        );

        history.appendChild(
            createTextElement("p", "No activity history available.", "empty-message")
        );

        return;
    }

    workouts.forEach(workout => {

        const details =
            `${workout.name} (${workout.type}) - ${workout.duration} min - ${workout.calories} kcal - ${workout.date}`;

        list.appendChild(createTextElement("div", details));
        history.appendChild(createTextElement("div", details));
    });
}

// =====================================
// WEEKLY ACTIVITY CHART
// =====================================

let activityChart = null;

function updateActivityChart() {

    const canvas = document.getElementById("activityChart");

    if (!canvas || typeof Chart === "undefined") return;

    const labels = [];
    const values = [];

    for (let i = 6; i >= 0; i--) {

        const date = new Date();
        date.setDate(date.getDate() - i);

        const key = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        labels.push(
            date.toLocaleDateString("en-IN", { weekday: "short" })
        );

        values.push(fitnessData.steps[key] || 0);
    }

    if (activityChart) {
        activityChart.destroy();
    }

    activityChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Daily Steps",
                data: values,
                backgroundColor: "#16a477",
                borderRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// =====================================
// INITIALIZE APPLICATION
// =====================================

displayWorkoutHistory();
updateDashboard();
// =====================================
// NUTRITION TRACKER
// =====================================

// Load saved food records
fitnessData.foods = fitnessData.foods || [];

function updateNutrition() {
    const todayFoods = fitnessData.foods.filter(
        food => food.date === todayKey
    );

    const totals = todayFoods.reduce((sum, food) => {
        sum.calories += food.calories;
        sum.protein += food.protein;
        sum.carbs += food.carbs;
        sum.fat += food.fat;
        return sum;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

    document.getElementById("foodCalories").textContent = totals.calories;
    document.getElementById("foodProtein").textContent = totals.protein + " g";
    document.getElementById("foodCarbs").textContent = totals.carbs + " g";
    document.getElementById("foodFat").textContent = totals.fat + " g";

    const list = document.getElementById("foodList");
    list.innerHTML = "";

    if (todayFoods.length === 0) {
        list.appendChild(
            createTextElement("p", "No food entries added yet.", "empty-message")
        );
    } else {
        todayFoods.forEach(food => {
            const item = document.createElement("div");
            item.className = "history-item";

            const details = createTextElement(
                "span",
                `${food.name} · ${food.calories} kcal · P: ${food.protein}g · C: ${food.carbs}g · F: ${food.fat}g`
            );

            const deleteButton = createTextElement("button", "Delete");
            deleteButton.type = "button";
            deleteButton.addEventListener("click", () => {
                fitnessData.foods = fitnessData.foods.filter(
                    savedFood => savedFood.id !== food.id
                );
                saveNutrition();
            });

            item.append(details, deleteButton);
            list.appendChild(item);
        });
    }
}

function saveNutrition() {
    localStorage.setItem("fitTrackData", JSON.stringify(fitnessData));
    updateNutrition();
}

// Add food
document.getElementById("foodButton").addEventListener("click", function () {
    const name = document.getElementById("foodName").value.trim();

    const calories = Number(document.getElementById("foodCalorieInput").value);
    const protein = Number(document.getElementById("foodProteinInput").value);
    const carbs = Number(document.getElementById("foodCarbsInput").value);
    const fat = Number(document.getElementById("foodFatInput").value);

    const message = document.getElementById("foodMessage");

    if (!name) {
        message.textContent = "Please enter a food name.";
        return;
    }

    const inputs = [
        "foodCalorieInput",
        "foodProteinInput",
        "foodCarbsInput",
        "foodFatInput"
    ];

    const valid = inputs.every(id => {
        const input = document.getElementById(id);
        return input.value.trim() !== "" &&
            Number.isFinite(Number(input.value)) &&
            Number(input.value) >= 0;
    });

    if (!valid) {
        message.textContent = "Enter valid nutrition values (0 or more).";
        return;
    }

    fitnessData.foods.push({
        id: Date.now(),
        name,
        calories,
        protein,
        carbs,
        fat,
        date: todayKey
    });

    saveNutrition();

    message.textContent = "Food added successfully!";

    document.getElementById("foodName").value = "";
    inputs.forEach(id => {
        document.getElementById(id).value = "";
    });
});

// Display saved food entries
updateNutrition();
// =====================================
// WATER INTAKE & SLEEP TRACKER
// =====================================

fitnessData.water = fitnessData.water || {};
fitnessData.sleep = fitnessData.sleep || {};

let waterToday = fitnessData.water[todayKey] || 0;

// Create water goal
const dailyWaterGoal = 2500;

// Update water display
function updateWater() {
    document.getElementById("waterTotal").textContent =
        waterToday.toLocaleString() + " ml";

    const percentage = Math.min(
        Math.round((waterToday / dailyWaterGoal) * 100), 100
    );

    const waterMessage = document.getElementById("waterTotal");

    if (waterToday >= dailyWaterGoal) {
        waterMessage.title = "Daily water goal completed!";
    } else {
        waterMessage.title =
            `${percentage}% of your daily water goal completed`;
    }

    fitnessData.water[todayKey] = waterToday;
    localStorage.setItem("fitTrackData", JSON.stringify(fitnessData));
}

// Add water
document.getElementById("addWater").addEventListener("click", function () {
    waterToday += 250;
    updateWater();
});

// Reset water
document.getElementById("resetWater").addEventListener("click", function () {
    waterToday = 0;
    updateWater();
});

// Sleep tracker
document.getElementById("sleepButton").addEventListener("click", function () {
    const input = document.getElementById("sleepInput");
    const hours = Number(input.value);
    const result = document.getElementById("sleepResult");

    if (
        input.value.trim() === "" ||
        !Number.isFinite(hours) ||
        hours <= 0 ||
        hours > 24
    ) {
        result.textContent = "Please enter sleep hours between 0 and 24.";
        return;
    }

    fitnessData.sleep[todayKey] = hours;

    localStorage.setItem("fitTrackData", JSON.stringify(fitnessData));

    if (hours < 7) {
        result.textContent = `You slept ${hours} hours. Try to get more rest tonight.`;
    } else if (hours <= 9) {
        result.textContent = `You slept ${hours} hours. Great job getting enough rest!`;
    } else {
        result.textContent = `You slept ${hours} hours. Monitor how rested you feel.`;
    }
});

// Load today's saved sleep
function loadSleep() {
    const savedSleep = fitnessData.sleep[todayKey];

    if (savedSleep !== undefined) {
        document.getElementById("sleepResult").textContent =
            `Today's recorded sleep: ${savedSleep} hours.`;
    }
}

// Initialize wellness
updateWater();
loadSleep();
// =====================================
// BODY METRICS & BMI TRACKER
// =====================================

fitnessData.weightHistory = fitnessData.weightHistory || [];

function updateWeightHistory() {
    const history = document.getElementById("weightHistory");
    history.innerHTML = "";

    if (fitnessData.weightHistory.length === 0) {
        history.appendChild(
            createTextElement(
                "p",
                "No weight records added yet.",
                "empty-message"
            )
        );
        return;
    }

    fitnessData.weightHistory.forEach(record => {
        const item = document.createElement("div");
        item.className = "history-item";

        const details = createTextElement(
            "span",
            `${record.weight} kg — ${record.date}`
        );

        const deleteButton = createTextElement("button", "Delete");
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {
            fitnessData.weightHistory =
                fitnessData.weightHistory.filter(
                    saved => saved.id !== record.id
                );

            localStorage.setItem(
                "fitTrackData",
                JSON.stringify(fitnessData)
            );

            updateWeightHistory();
        });

        item.append(details, deleteButton);
        history.appendChild(item);
    });
}

// Calculate BMI and save weight
document.getElementById("bmiButton").addEventListener("click", function () {
    const weightInput = document.getElementById("weightInput");
    const heightInput = document.getElementById("heightInput");
    const result = document.getElementById("bmiResult");

    const weight = Number(weightInput.value);
    const heightCm = Number(heightInput.value);

    if (
        weightInput.value.trim() === "" ||
        heightInput.value.trim() === "" ||
        !Number.isFinite(weight) ||
        !Number.isFinite(heightCm) ||
        weight <= 0 ||
        heightCm <= 0 ||
        weight > 500 ||
        heightCm > 300
    ) {
        result.textContent = "Please enter a valid weight and height.";
        return;
    }

    const heightM = heightCm / 100;
    const bmi = weight / (heightM * heightM);

    let category = "";

    if (bmi < 18.5) {
        category = "Underweight";
    } else if (bmi < 25) {
        category = "Healthy weight";
    } else if (bmi < 30) {
        category = "Overweight";
    } else {
        category = "Obesity range";
    }

    result.textContent =
        `Your BMI is ${bmi.toFixed(1)} — ${category}`;

    fitnessData.weightHistory.unshift({
        id: Date.now(),
        weight: weight,
        height: heightCm,
        bmi: Number(bmi.toFixed(1)),
        date: todayKey
    });

    localStorage.setItem(
        "fitTrackData",
        JSON.stringify(fitnessData)
    );

    updateWeightHistory();
    weightInput.value = "";
});

// Load saved records
updateWeightHistory();
// =====================================
// FITTRACK PRO - ANALYTICS
// =====================================

let weeklyChartInstance = null;
let workoutChartInstance = null;

function updateAnalytics() {
    if (typeof Chart === "undefined") {
        console.error("Chart.js not loaded.");
        return;
    }

    // WEEKLY STEP CHART
    const weeklyCanvas = document.getElementById("weeklyChart");

    if (weeklyCanvas) {
        const labels = [];
        const stepValues = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);

            const key = [
                date.getFullYear(),
                String(date.getMonth() + 1).padStart(2, "0"),
                String(date.getDate()).padStart(2, "0")
            ].join("-");

            labels.push(
                date.toLocaleDateString("en-IN", { weekday: "short" })
            );

            stepValues.push(fitnessData.steps[key] || 0);
        }

        if (weeklyChartInstance) weeklyChartInstance.destroy();

        weeklyChartInstance = new Chart(weeklyCanvas, {
            type: "line",
            data: {
                labels,
                datasets: [{
                    label: "Steps",
                    data: stepValues,
                    borderColor: "#16a477",
                    backgroundColor: "rgba(22,164,119,0.12)",
                    fill: true,
                    tension: 0.35
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }

    // WORKOUT TYPE CHART
    const workoutCanvas = document.getElementById("workoutChart");

    if (workoutCanvas) {
        const workoutTypes = {};

        workouts.forEach(workout => {
            workoutTypes[workout.type] =
                (workoutTypes[workout.type] || 0) + 1;
        });

        const labels = Object.keys(workoutTypes);
        const values = Object.values(workoutTypes);

        if (workoutChartInstance) workoutChartInstance.destroy();

        workoutChartInstance = new Chart(workoutCanvas, {
            type: "doughnut",
            data: {
                labels: labels.length ? labels : ["No workouts yet"],
                datasets: [{
                    data: values.length ? values : [1],
                    backgroundColor: [
                        "#16a477",
                        "#70c9a8",
                        "#f3bd61",
                        "#7898d4",
                        "#e58a8a"
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: "bottom" }
                }
            }
        });
    }
}

// Analytics summary
function updateAnalyticsSummary() {
    const totalWorkouts = workouts.length;

    const totalCalories = workouts.reduce(
        (sum, workout) => sum + workout.calories, 0
    );

    const totalMinutes = workouts.reduce(
        (sum, workout) => sum + workout.duration, 0
    );

    console.log("FITTRACK ANALYTICS");
    console.log("Total workouts:", totalWorkouts);
    console.log("Total calories:", totalCalories);
    console.log("Total workout minutes:", totalMinutes);
}

// Initialize analytics
updateAnalytics();
updateAnalyticsSummary();
// =====================================
// FITTRACK PRO - PERSONAL GOALS
// =====================================

function updateGoalDisplay() {
    const percentage = Math.min(
        Math.round((steps / goal) * 100),
        100
    );

    document.getElementById("goalProgress").style.width =
        percentage + "%";

    document.getElementById("goalProgressText").textContent =
        `${percentage}% completed (${steps.toLocaleString()} / ${goal.toLocaleString()} steps)`;

    document.getElementById("goalMessage")?.remove();

    const message = document.createElement("p");
    message.id = "goalMessage";
    message.className = "goal-message";

    if (percentage >= 100) {
        message.textContent = "🎉 Congratulations! You achieved your daily step goal!";
    } else {
        message.textContent =
            `Keep going! ${Math.max(goal - steps, 0).toLocaleString()} steps remaining.`;
    }

    document.getElementById("goalProgress").parentElement
        .appendChild(message);
}

// Save a new daily step goal
document.getElementById("goalButton").addEventListener("click", function () {
    const input = document.getElementById("goalInput");
    const newGoal = Number(input.value);
    const message = document.getElementById("goalMessage");

    if (
        input.value.trim() === "" ||
        !Number.isInteger(newGoal) ||
        newGoal <= 0 ||
        newGoal > 100000
    ) {
        message.textContent = "Enter a valid goal between 1 and 100,000 steps.";
        return;
    }

    goal = newGoal;
    fitnessData.goal = goal;

    saveData();

    message.textContent = "Your new daily goal has been saved!";
    input.value = "";

    updateGoalDisplay();
    updateDashboard();
});

// Initialize goal display
updateGoalDisplay();
// =====================================
// FITTRACK PRO - COMPLETE HISTORY
// =====================================

function displayCompleteHistory(filter = "all") {
    const container = document.getElementById("historyList");
    container.innerHTML = "";

    const records = [];

    // Workout records
    if (filter === "all" || filter === "workouts") {
        workouts.forEach(workout => {
            records.push({
                type: "Workout",
                name: workout.name,
                details: `${workout.duration} minutes · ${workout.calories} kcal`,
                date: workout.date
            });
        });
    }

    // Food records
    if (filter === "all" || filter === "nutrition") {
        (fitnessData.foods || []).forEach(food => {
            records.push({
                type: "Nutrition",
                name: food.name,
                details: `${food.calories} kcal · Protein ${food.protein}g`,
                date: food.date
            });
        });
    }

    // Step records
    if (filter === "all" || filter === "activity") {
        Object.entries(fitnessData.steps || {}).forEach(([date, count]) => {
            if (count > 0) {
                records.push({
                    type: "Activity",
                    name: "Daily Steps",
                    details: `${count.toLocaleString()} steps`,
                    date
                });
            }
        });
    }

    // Water records
    if (filter === "all" || filter === "wellness") {
        Object.entries(fitnessData.water || {}).forEach(([date, amount]) => {
            if (amount > 0) {
                records.push({
                    type: "Wellness",
                    name: "Water Intake",
                    details: `${amount.toLocaleString()} ml`,
                    date
                });
            }
        });

        Object.entries(fitnessData.sleep || {}).forEach(([date, hours]) => {
            records.push({
                type: "Wellness",
                name: "Sleep",
                details: `${hours} hours`,
                date
            });
        });
    }

    // Sort newest first
    records.sort((a, b) => b.date.localeCompare(a.date));

    if (records.length === 0) {
        container.appendChild(
            createTextElement("p", "No records found.", "empty-message")
        );
        return;
    }

    records.forEach(record => {
        const item = document.createElement("div");
        item.className = "history-item";

        const info = document.createElement("div");

        info.append(
            createTextElement("strong", record.name),
            createTextElement("p", record.details),
            createTextElement("small", `${record.type} · ${record.date}`)
        );

        item.appendChild(info);
        container.appendChild(item);
    });
}

// History filters
const historyFilters = document.querySelectorAll("[data-history-filter]");

historyFilters.forEach(button => {
    button.addEventListener("click", function () {
        historyFilters.forEach(item => item.classList.remove("active"));
        this.classList.add("active");

        displayCompleteHistory(this.dataset.historyFilter);
    });
});

// Initial history display
displayCompleteHistory();