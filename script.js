// State stored in localStorage so user data persists on refresh
let dailyGoal = Number(localStorage.getItem("vp_dailyGoal")) || 2200;
let loggedMeals = JSON.parse(localStorage.getItem("vp_loggedMeals")) || [];

// DOM Elements
const bmrForm = document.getElementById("bmrForm");
const dailyGoalDisplay = document.getElementById("dailyGoalDisplay");
const consumedDisplay = document.getElementById("consumedDisplay");
const remainingDisplay = document.getElementById("remainingDisplay");
const progressFill = document.getElementById("progressFill");
const foodForm = document.getElementById("foodForm");
const foodNameInput = document.getElementById("foodName");
const foodCaloriesInput = document.getElementById("foodCalories");
const foodList = document.getElementById("foodList");
const clearLogBtn = document.getElementById("clearLogBtn");
const quickChips = document.querySelectorAll(".chip");

// 1. Calculate Daily Calorie Target (Mifflin-St Jeor Equation)
bmrForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const gender = document.getElementById("gender").value;
  const age = Number(document.getElementById("age").value);
  const weight = Number(document.getElementById("weight").value);
  const height = Number(document.getElementById("height").value);
  const activity = Number(document.getElementById("activity").value);
  const goalAdjustment = Number(document.getElementById("goal").value);

  let bmr = 10 * weight + 6.25 * height - 5 * age;
  bmr += gender === "male" ? 5 : -161;

  const tdee = Math.round(bmr * activity + goalAdjustment);
  dailyGoal = Math.max(1200, tdee); // Safe floor

  localStorage.setItem("vp_dailyGoal", dailyGoal);
  updateUI();
});

// 2. Add Custom Meal
foodForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = foodNameInput.value.trim();
  const calories = Number(foodCaloriesInput.value);

  if (!name || calories <= 0) return;

  addMeal(name, calories);
  foodNameInput.value = "";
  foodCaloriesInput.value = "";
});

// 3. Quick-Add Preset Chips
quickChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const name = chip.dataset.name;
    const calories = Number(chip.dataset.cal);
    addMeal(name, calories);
  });
});

function addMeal(name, calories) {
  loggedMeals.push({ id: Date.now(), name, calories });
  saveAndRender();
}

function removeMeal(id) {
  loggedMeals = loggedMeals.filter((meal) => meal.id !== id);
  saveAndRender();
}

clearLogBtn.addEventListener("click", () => {
  loggedMeals = [];
  saveAndRender();
});

function saveAndRender() {
  localStorage.setItem("vp_loggedMeals", JSON.stringify(loggedMeals));
  updateUI();
}

function updateUI() {
  // Update Goal Display
  dailyGoalDisplay.textContent = `${dailyGoal.toLocaleString()} kcal`;

  // Calculate Totals
  const totalConsumed = loggedMeals.reduce((sum, item) => sum + item.calories, 0);
  const remaining = dailyGoal - totalConsumed;
  const percentage = Math.min(100, Math.round((totalConsumed / dailyGoal) * 100));

  consumedDisplay.textContent = totalConsumed.toLocaleString();
  remainingDisplay.textContent = remaining.toLocaleString();

  // Progress bar color changes to red if over target
  progressFill.style.width = `${percentage}%`;
  progressFill.style.backgroundColor = remaining < 0 ? "#ef4444" : "#10b981";
  remainingDisplay.style.color = remaining < 0 ? "#ef4444" : "#0f172a";

  // Render Logged Meals
  if (loggedMeals.length === 0) {
    foodList.innerHTML = `<li class="empty-msg">No meals logged yet today. Add a food above!</li>`;
    return;
  }

  foodList.innerHTML = loggedMeals
    .map(
      (meal) => `
      <li class="food-item">
        <span>${meal.name} <strong>${meal.calories} kcal</strong></span>
        <button class="delete-btn" title="Remove" onclick="removeMeal(${meal.id})">&times;</button>
      </li>
    `
    )
    .join("");
}

// Initial render on page load
updateUI();