let loadingScreen = document.getElementById("loadingScreen");
function showLoading() {
  loadingScreen.style.display = "flex";
}

function hideLoading() {
  loadingScreen.style.display = "none";
}
// end of main loading screnn

function displayMeals(meals, containerId) {
  if (!meals) {
    document.getElementById(containerId).innerHTML = "";
    return;
  }

  let cartona = "";
  meals.forEach(meal => {
    cartona += `
      <div class="col-md-3">
        <div class="position-relative overflow-hidden raduis meal-card" data-id="${meal.idMeal}">
          <img src="${meal.strMealThumb}" class="d-block w-100 raduis">
          <div class="meal-layer position-absolute d-flex align-items-center justify-content-start w-100 h-100">
            <h3 class="text-black">${meal.strMeal}</h3>
          </div>
        </div>
      </div>
    `;
  });
  document.getElementById(containerId).innerHTML = 
    `<div class="row g-4 justify-content-start">${cartona}</div>`;
  document.querySelectorAll(".meal-card").forEach(card => {
    card.addEventListener("click", () => {
      getMealDetails(card.getAttribute("data-id"));
    });
  });
}
async function fetchAndDisplayMeals(url, containerId) {
  showLoading();
  try {
    let response = await fetch(url);
    let data = await response.json();
    displayMeals(data.meals, containerId);
  } catch (error) {
    console.error("Error fetching meals:", error);
  }
  hideLoading();
}

function showSection(sectionId) {
  document.getElementById("home").style.display = sectionId === "home" ? "block" : "none";
  document.getElementById("search").style.display = sectionId === "search" ? "block" : "none";
  document.getElementById("mealDetails").style.display = sectionId === "mealDetails" ? "block" : "none";
  document.getElementById("contact").classList.toggle("d-none", sectionId !== "contact");
}

function closeSideNav() {
  sideNav.classList.remove("expanded");
  darkPanel.classList.remove("show");
  toggleIcon.classList.replace("fa-xmark", "fa-align-justify");
}

// home
async function getDefaultMeals() {
  await fetchAndDisplayMeals(
    `https://www.themealdb.com/api/json/v1/1/search.php?s=`,
    "mealsCartona"
  );
}

// details of meal
async function getMealDetails(id) {
  showLoading();
  try {
    let response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
    let data = await response.json();
    let meal = data.meals[0];

    let ingredients = "";
    for (let i = 1; i <= 20; i++) {
      if (meal[`strIngredient${i}`]) {
        ingredients += `<span class="recipe-item">${meal[`strIngredient${i}`]} - ${meal[`strMeasure${i}`]}</span>`;
      }
    }

    const content = `
      <div class="meal-details row">
        <div class="col-md-4">
          <img src="${meal.strMealThumb}" class="w-100 d-block mb-3">
          <h2 class="mt-3">${meal.strMeal}</h2>
        </div>

        <div class="col-md-8">
          <h3>Instructions</h3>
          <p>${meal.strInstructions}</p>

          <h4>Area: ${meal.strArea}</h4>
          <h4>Category: ${meal.strCategory}</h4>

          <h4 class="mb-3">Ingredients:</h4>
          <div>${ingredients}</div>

          <h4 class="mt-3">Tags:</h4>
          <div>
            ${meal.strSource ? `<a class="btn btn-success mt-2" target="_blank" href="${meal.strSource}">Source</a>` : ""}
            ${meal.strYoutube ? `<a class="btn btn-danger mt-2 ms-2" target="_blank" href="${meal.strYoutube}">YouTube</a>` : ""}
          </div>
        </div>
      </div>
    `;

    document.getElementById("mealDetails").innerHTML = content;
    showSection("mealDetails");
  } catch (error) {
    console.error("Error fetching meal details:", error);
  }
  hideLoading();
}

// side navbar
let sideNav = document.getElementById("sideNav");
let darkPanel = document.getElementById("darkPanel");
let toggleIcon = document.getElementById("toggleIcon");

toggleIcon.addEventListener("click", () => {
  const isOpen = sideNav.classList.contains("expanded");
  if (isOpen) {
    darkPanel.classList.add("closing");
    setTimeout(() => {
      sideNav.classList.remove("expanded");
      darkPanel.classList.remove("show", "closing");
    }, 400);
    toggleIcon.classList.replace("fa-xmark", "fa-align-justify");
  } else {
    sideNav.classList.add("expanded");
    darkPanel.classList.add("show");
    toggleIcon.classList.replace("fa-align-justify", "fa-xmark");
  }
});

// search
function showSearchInputs() {
  showSection("search");
  document.getElementById("searchResults").innerHTML = "";
  document.getElementById("searchByName").value = "";
  document.getElementById("searchByLetter").value = "";
}

function showSearchLoading() {
  document.getElementById("loadingArea").innerHTML = `
    <div class="spinner"></div>
  `;
}

function hideSearchLoading() {
  document.getElementById("loadingArea").innerHTML = "";
}

async function searchByName(name) {
  document.getElementById("searchResults").innerHTML = "";
  showSearchLoading();

  if (name.trim() === "") {
    hideSearchLoading();
    return;
  }

  try {
    let res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${name}`);
    let data = await res.json();
    hideSearchLoading();
    displayMeals(data.meals, "searchResults");
  } catch (error) {
    console.error("Error searching by name:", error);
    hideSearchLoading();
  }
}

async function searchByFirstLetter(letter) {
  document.getElementById("searchResults").innerHTML = "";
  showSearchLoading();

  if (letter.trim() === "") {
    hideSearchLoading();
    return;
  }

  try {
    let res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?f=${letter}`);
    let data = await res.json();
    hideSearchLoading();
    displayMeals(data.meals, "searchResults");
  } catch (error) {
    console.error("Error searching by letter:", error);
    hideSearchLoading();
  }
}

// category
async function showCategories() {
  showSection("home");
  document.getElementById("mealsCartona").innerHTML = `
    <div class="d-flex justify-content-center align-items-center w-100 loading-box">
      <div class="spinner"></div>
    </div>
  `;

  try {
    let res = await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
    let data = await res.json();
    await new Promise(r => setTimeout(r, 300));
    let categories = data.categories;

    let container = "";
    categories.forEach(cat => {
      container += `
        <div class="col-md-3">
          <div class="position-relative overflow-hidden raduis meal-card category-card" data-name="${cat.strCategory}">
            <img src="${cat.strCategoryThumb}" class="d-block w-100 raduis">
            <div class="meal-layer position-absolute d-flex align-items-center justify-content-start w-100 h-100">
              <h3 class="text-black">${cat.strCategory}</h3>
            </div>
          </div>
        </div>
      `;
    });

    document.getElementById("mealsCartona").innerHTML = 
      `<div class="row mt-2 g-4 justify-content-start">${container}</div>`;

    document.querySelectorAll(".category-card").forEach(card => {
      card.addEventListener("click", () => {
        let categoryName = card.getAttribute("data-name");
        getMealsByCategory(categoryName);
      });
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
  }
}

async function getMealsByCategory(categoryName) {
  await fetchAndDisplayMeals(
    `https://www.themealdb.com/api/json/v1/1/filter.php?c=${categoryName}`,
    "mealsCartona"
  );
  showSection("home");
}

// areas
async function showAreas() {
  showSection("home");
  document.getElementById("mealsCartona").innerHTML = `
    <div class="d-flex justify-content-center align-items-center w-100 loading-box">
      <div class="spinner"></div>
    </div>
  `;

  try {
    let res = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?a=list");
    let data = await res.json();
    await new Promise(r => setTimeout(r, 300));
    let areas = data.meals;

    let container = "";
    areas.forEach(area => {
      container += `
        <div class="col-md-3">
          <div class="position-relative overflow-hidden raduis meal-card area-card text-center" data-area="${area.strArea}" style="height:140px;">
            <i class="fa-solid fa-house-laptop fa-4x text-white mt-3"></i>
            <h3 class="text-white mt-2">${area.strArea}</h3>
          </div>
        </div>
      `;
    });

    document.getElementById("mealsCartona").innerHTML = 
      `<div class="row mt-4 g-0 justify-content-start">${container}</div>`;

    document.querySelectorAll(".area-card").forEach(card => {
      card.addEventListener("click", () => {
        let areaName = card.getAttribute("data-area");
        getMealsByArea(areaName);
      });
    });
  } catch (error) {
    console.error("Error fetching areas:", error);
  }
}

async function getMealsByArea(areaName) {
  await fetchAndDisplayMeals(
    `https://www.themealdb.com/api/json/v1/1/filter.php?a=${areaName}`,
    "mealsCartona"
  );
  showSection("home");
}

// ingredients
async function showIngredients() {
  showSection("home");
  document.getElementById("mealsCartona").innerHTML = `
    <div class="d-flex justify-content-center align-items-center w-100 loading-box">
      <div class="spinner"></div>
    </div>
  `;

  try {
    let res = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?i=list");
    let data = await res.json();
    await new Promise(r => setTimeout(r, 300));

    let ingredients = data.meals.filter(
      item => item.strIngredient && item.strDescription && item.strDescription.trim() !== ""
    ).slice(0, 20);

    let container = "";
    ingredients.forEach(item => {
      container += `
        <div class="col-md-3">
          <div class="position-relative overflow-hidden raduis meal-card ingredient-card text-center" data-ingredient="${item.strIngredient}" style="height:220px;">
            <i class="fa-solid fa-drumstick-bite fa-4x text-white mt-3"></i>
            <h3 class="text-white mt-2">${item.strIngredient}</h3>
            <p class="text-white d-flex align-items-center justify-content-center text-center"
                style="font-size:16px;height:auto;overflow:hidden;">
              ${item.strDescription}
            </p>
          </div>
        </div>
      `;
    });

    document.getElementById("mealsCartona").innerHTML = 
      `<div class="row mt-0 g-3 justify-content-start">${container}</div>`;

    document.querySelectorAll(".ingredient-card").forEach(card => {
      card.addEventListener("click", () => {
        let ingredientName = card.getAttribute("data-ingredient");
        getMealsByIngredient(ingredientName);
      });
    });
  } catch (error) {
    console.error("Error fetching ingredients:", error);
  }
}

async function getMealsByIngredient(ingredientName) {
  await fetchAndDisplayMeals(
    `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredientName}`,
    "mealsCartona"
  );
  showSection("home");
}

// contact page
const nameInput = document.getElementById("nameInput");
const emailInput = document.getElementById("emailInput");
const phoneInput = document.getElementById("phoneInput");
const ageInput = document.getElementById("ageInput");
const passInput = document.getElementById("passInput");
const repassInput = document.getElementById("repassInput");
const submitBtn = document.getElementById("submitBtn");

function validateField(input, regex, errorDiv) {
  if (regex.test(input.value.trim())) {
    errorDiv.classList.remove("active");
    input.classList.remove("input-error");
    return true;
  } else {
    errorDiv.classList.add("active");
    input.classList.add("input-error");
    return false;
  }
}

function updateSubmitButton() {
  const isValid =
    validateField(nameInput, /^[A-Za-z\s]+$/, document.getElementById("nameError")) &&
    validateField(emailInput, /^[^\s@]+@[^\s@]+\.[^\s@]+$/, document.getElementById("emailError")) &&
    validateField(phoneInput, /^[0-9]{10,15}$/, document.getElementById("phoneError")) &&
    validateField(ageInput, /^(?:1[89]|[2-9]\d)$/, document.getElementById("ageError")) &&
    validateField(passInput, /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/, document.getElementById("passError")) &&
    validateField(repassInput, new RegExp("^" + passInput.value + "$"), document.getElementById("repassError"));

  submitBtn.disabled = !isValid;
  return isValid;
}

[nameInput, emailInput, phoneInput, ageInput, passInput, repassInput].forEach(input => {
  input.addEventListener("input", updateSubmitButton);
});

submitBtn.addEventListener("mousedown", () => {
  submitBtn.classList.add("pressed-shadow");
});

submitBtn.addEventListener("click", (e) => {
  e.preventDefault();
});

// press on li elements
document.querySelector("#darkPanel ul li:first-child").addEventListener("click", () => {
  showSearchInputs();
  closeSideNav();
});

document.querySelector("#darkPanel ul li:nth-child(2)").addEventListener("click", () => {
  showCategories();
  closeSideNav();
});

document.querySelector("#darkPanel ul li:nth-child(3)").addEventListener("click", () => {
  showAreas();
  closeSideNav();
});

document.querySelector("#darkPanel ul li:nth-child(4)").addEventListener("click", () => {
  showIngredients();
  closeSideNav();
});

document.querySelector("#darkPanel ul li:nth-child(5)").addEventListener("click", () => {
  showSection("contact");
  closeSideNav();
});

getDefaultMeals();