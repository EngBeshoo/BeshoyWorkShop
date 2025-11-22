 let row = document.getElementsByClassName('row gy-5')[0];
let sideBar = document.getElementById("sideBar");
let toggleBtn = document.getElementById("toggleBtn");
    let currentActiveMenu = null;

    // إخفاء spinner بعد التحميل
    window.addEventListener('load', function() {
      document.querySelector('.sk-fading-circle').style.display = 'none';
    });

    // toggle sidebar
    toggleBtn.addEventListener("click", function() {
      sideBar.classList.toggle("open");
      toggleBtn.innerHTML = sideBar.classList.contains("open") ?
        `<i class="fa-solid fa-xmark"></i>` :
        `<i class="fa-solid fa-bars"></i>`;
    });

    // إضافة active class للقائمة النشطة
    function setActiveMenu(menuItem) {
      if (currentActiveMenu) {
        currentActiveMenu.classList.remove('active');
      }
      menuItem.classList.add('active');
      currentActiveMenu = menuItem;
    }

    let searchMenu = document.getElementById("searchMenu");
    let categoriesMenu = document.getElementById("categoriesMenu");
    let areaMenu = document.getElementById("areaMenu");
    let ingredientsMenu = document.getElementById("ingredientsMenu");
    let contactMenu = document.getElementById("contactMenu");

    // تحميل الوجبات الافتراضية
    async function getDefaultMeals() {
      showLoading();
      try {
        let res = await fetch('https://www.themealdb.com/api/json/v1/1/search.php?f=a');
        let data = await res.json();
        displayMeals(data.meals);
      } catch (error) {
        console.error('Error fetching meals:', error);
        row.innerHTML = `<div class="col-12 text-center text-white"><p>Error loading meals. Please try again.</p></div>`;
      }
      hideLoading();
    }

    getDefaultMeals();

    // عرض الوجبات
    function displayMeals(meals) {
      if (!meals) {
        row.innerHTML = `<div class="col-12 text-center text-white"><p>No meals found.</p></div>`;
        return;
      }

      let cartona = '';
      meals.forEach(meal => {
        cartona += `
          <div class="col-md-3 col-sm-6 mb-4">
            <div class="meal-card" onclick="showMealDetail('${meal.idMeal}')">
              <img src="${meal.strMealThumb}" class="w-100">
              <div class="overlay">
                <h3>${meal.strMeal}</h3>
              </div>
            </div>
          </div>`;
      });
      row.innerHTML = cartona;
    }

    // عرض تفاصيل الوجبة
    async function showMealDetail(id) {
  showLoading();
  try {
    let res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
    let data = await res.json();
    let meal = data.meals[0];

    // استخراج المكونات (Recipes)
    let recipes = '';
    for (let i = 1; i <= 20; i++) {
      if (meal[`strIngredient${i}`] && meal[`strIngredient${i}`].trim() !== '') {
        recipes += `
          <span class="badge bg-info text-dark m-1 p-2">
            ${meal[`strMeasure${i}`]} ${meal[`strIngredient${i}`]}
          </span>`;
      }
    }

    // استخراج Tags
    let tags = '';
    if (meal.strTags) {
      meal.strTags.split(',').forEach(tag => {
        tags += `<span class="badge bg-danger m-1 p-2">${tag}</span>`;
      });
    }

    row.innerHTML = `
      <div class="col-12 meal-details p-4">
        <div class="row">

          <div class="col-md-4">
            <img src="${meal.strMealThumb}" class="w-100 rounded mb-3">
            <h2 class="mt-3">${meal.strMeal}</h2>
          </div>

          <div class="col-md-8 text-white">

            <h2 class="fw-bolder mb-3">Instructions</h2>
            <p>${meal.strInstructions}</p>

            <h4 class="mt-4"><strong>Area :</strong> ${meal.strArea}</h4>
            <h4 class="mt-3"><strong>Category :</strong> ${meal.strCategory}</h4>

            <h3 class="mt-4">Recipes :</h3>
            <div class="d-flex flex-wrap mb-4">${recipes}</div>

            <h3 class="mt-4">Tags :</h3>
            <div class="d-flex flex-wrap mb-4">
              <a href="${meal.strSource}" target="_blank" class="btn btn-success me-3">Source</a>
              <a href="${meal.strYoutube}" target="_blank" class="btn btn-danger">Youtube</a>
            </div>

            <button onclick="getDefaultMeals()" class="btn btn-secondary mt-3">
              <i class="fa-solid fa-arrow-left me-2"></i>Back
            </button>

          </div>
        </div>
      </div>
    `;

  } catch (error) {
    console.error('Error fetching meal details:', error);
    row.innerHTML = `<div class="col-12 text-center text-white"><p>Error loading meal details. Please try again.</p></div>`;
  }
  hideLoading();
}


   // Search
searchMenu.addEventListener('click', () => {
    setActiveMenu(searchMenu);
    row.innerHTML = `
       <div class="col-12">
        <div class="row">

            <!-- Search By Name -->
            <div class="col-md-6 search-container">
                <h3 class="text-white mb-3">Search By Name</h3>
                <input type="text" id="searchInput" class="search-input w-100" placeholder="Search for a meal by name...">
                <div class="row gy-4 mt-3" id="searchResults"></div>
            </div>

            <!-- Search By First Letter -->
            <div class="col-md-6 search-container">
                <h3 class="text-white mb-3">Search By First Letter</h3>
                <input type="text" id="letterSearch" maxlength="1" class="search-input w-100" placeholder="Enter a single letter">
                <div class="row gy-4 mt-3" id="letterResults"></div>
            </div>

        </div>
    </div>
    `;
    
    let searchInput = document.getElementById("searchInput");
    let searchResults = document.getElementById("searchResults");
    let letterSearch = document.getElementById("letterSearch");
    let letterResults = document.getElementById("letterResults");
    
    searchInput.focus();
    
    // Search by name
    searchInput.addEventListener('input', async () => {
        if(searchInput.value.trim() !== '') {
            showLoading();
            try {
                let res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${searchInput.value}`);
                let data = await res.json();
                
                if(data.meals) {
                    let resultsHTML = '';
                    data.meals.forEach(meal => {
                        resultsHTML += `
                            <div class="col-md-3 col-sm-6">
                                <div class="meal-card" onclick="showMealDetail('${meal.idMeal}')">
                                    <img src="${meal.strMealThumb}" class="w-100">
                                    <div class="overlay">
                                        <h3>${meal.strMeal}</h3>
                                    </div>
                                </div>
                            </div>`;
                    });
                    searchResults.innerHTML = resultsHTML;
                } else {
                    searchResults.innerHTML = `<div class="col-12 text-center text-white"><p>No meals found for "${searchInput.value}"</p></div>`;
                }
            } catch (error) {
                console.error('Error searching meals:', error);
                searchResults.innerHTML = `<div class="col-12 text-center text-white"><p>Error searching meals. Please try again.</p></div>`;
            }
            hideLoading();
        } else {
            searchResults.innerHTML = '';
        }
    });
    
    // Search by first letter
    letterSearch.addEventListener('input', async () => {
        let letter = letterSearch.value.trim().toLowerCase();
        
        if(letter.length === 1 && letter.match(/[a-z]/)) {
            showLoading();
            try {
                let res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?f=${letter}`);
                let data = await res.json();
                
                if(data.meals) {
                    let resultsHTML = '';
                    data.meals.forEach(meal => {
                        resultsHTML += `
                            <div class="col-md-3 col-sm-6">
                                <div class="meal-card" onclick="showMealDetail('${meal.idMeal}')">
                                    <img src="${meal.strMealThumb}" class="w-100">
                                    <div class="overlay">
                                        <h3>${meal.strMeal}</h3>
                                    </div>
                                </div>
                            </div>`;
                    });
                    letterResults.innerHTML = resultsHTML;
                } else {
                    letterResults.innerHTML = `<div class="col-12 text-center text-white"><p>No meals found starting with "${letter.toUpperCase()}"</p></div>`;
                }
            } catch (error) {
                console.error('Error searching by letter:', error);
                letterResults.innerHTML = `<div class="col-12 text-center text-white"><p>Error searching by letter. Please try again.</p></div>`;
            }
            hideLoading();
        } else if(letter.length > 1) {
            letterResults.innerHTML = `<div class="col-12 text-center text-white"><p>Please enter only one letter</p></div>`;
        } else {
            letterResults.innerHTML = '';
        }
    });
});
// ================= Categories =================
categoriesMenu.addEventListener('click', async () => {
    setActiveMenu(categoriesMenu);
    showLoading();
    try {
        let res = await fetch(`https://www.themealdb.com/api/json/v1/1/categories.php`);
        let data = await res.json();
        let categories = data.categories;
        let cartona = '';

        categories.forEach(cat => {
            // قص الوصف لو طويل
            let description = cat.strCategoryDescription ?
                cat.strCategoryDescription.substring(0, 120) + '...' :
                'No description available';

            cartona += `
                <div class="col-md-3 col-sm-6 mb-4">
                    <div class="category-item" onclick="getCategoryMeals('${cat.strCategory}')">
                        <img src="${cat.strCategoryThumb}" class="w-100">
                        <div class="category-overlay">
                            <h3 class="">${cat.strCategory}</h3>
                            <p>${description}</p>
                        </div>
                    </div>
                </div>`;
        });

        row.innerHTML = cartona;

    } catch (error) {
        console.error('Error fetching categories:', error);
        row.innerHTML = `<div class="col-12 text-center text-white">
            <p>Error loading categories. Please try again.</p>
        </div>`;
    }

    hideLoading();
});


// ================= Get Meals of Selected Category =================
async function getCategoryMeals(category) {
    showLoading();
    try {
        let res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`);
        let data = await res.json();

        if (data.meals) {
            displayMeals(data.meals);   // نفس عرض الكروت
        } else {
            row.innerHTML = `<div class="col-12 text-center text-white">
                <p>No meals found for this category.</p>
            </div>`;
        }

    } catch (error) {
        console.error("Error fetching category meals:", error);
        row.innerHTML = `<div class="col-12 text-center text-white">
            <p>Error loading meals. Please try again.</p>
        </div>`;
    }

    hideLoading();
}


    // Area
    areaMenu.addEventListener('click', async () => {
      setActiveMenu(areaMenu);
      showLoading();
      try {
        let res = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?a=list');
        let data = await res.json();
        let areas = data.meals;
        let cartona = '';
        areas.forEach(area => {
          cartona += `
            <div class="col-md-3 col-sm-6 mb-4 text-center">
              <div class="area-item" onclick="getAreaMeals('${area.strArea}')">
                <i class="fa-solid fa-house-laptop fa-4x text-white"></i>
                <h3>${area.strArea}</h3>
              </div>
            </div>`;
        });
        row.innerHTML = cartona;
      } catch (error) {
        console.error('Error fetching areas:', error);
        row.innerHTML = `<div class="col-12 text-center text-white"><p>Error loading areas. Please try again.</p></div>`;
      }
      hideLoading();
    });

    async function getAreaMeals(area) {
      showLoading();
      try {
        let res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`);
        let data = await res.json();
        displayMeals(data.meals);
      } catch (error) {
        console.error('Error fetching area meals:', error);
        row.innerHTML = `<div class="col-12 text-center text-white"><p>Error loading meals. Please try again.</p></div>`;
      }
      hideLoading();
    }

    // Ingredients
    ingredientsMenu.addEventListener('click', async () => {
      setActiveMenu(ingredientsMenu);
      showLoading();
      try {
        let res = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?i=list');
        let data = await res.json();
        let ingredients = data.meals.slice(0, 20); // أول 20 مكون
        let cartona = '';
        ingredients.forEach(ing => {
          cartona += `
            <div class="col-md-3 col-sm-6 mb-4">
              <div class="ingredient-item" onclick="getIngredientMeals('${ing.strIngredient}')">
                <i class="fa-solid fa-drumstick-bite fa-4x text-white"></i>
                <h3>${ing.strIngredient}</h3>
              </div>
            </div>`;
        });
        row.innerHTML = cartona;
      } catch (error) {
        console.error('Error fetching ingredients:', error);
        row.innerHTML = `<div class="col-12 text-center text-white"><p>Error loading ingredients. Please try again.</p></div>`;
      }
      hideLoading();
    });

    async function getIngredientMeals(ingredient) {
      showLoading();
      try {
        let res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`);
        let data = await res.json();
        if(data.meals) {
          displayMeals(data.meals);
        } else {
          row.innerHTML = `<div class="col-12 text-center text-white"><p>No meals found with ${ingredient}</p></div>`;
        }
      } catch (error) {
        console.error('Error fetching ingredient meals:', error);
        row.innerHTML = `<div class="col-12 text-center text-white"><p>Error loading meals. Please try again.</p></div>`;
      }
      hideLoading();
    }

    // Contact
    contactMenu.addEventListener('click', () => {
      setActiveMenu(contactMenu);
      row.innerHTML = `
        <div class="col-12 text-white">
          <h2 class="mb-4">Contact Us</h2>
          <form class="contact-form">
            <div class="row">
              <div class="col-md-6">
                <input type="text" class="form-control" placeholder="Your Name" required>
              </div>
              <div class="col-md-6">
                <input type="email" class="form-control" placeholder="Your Email" required>
              </div>
              <div class="col-12">
                <input type="text" class="form-control" placeholder="Subject">
              </div>
              <div class="col-12">
                <textarea class="form-control" rows="5" placeholder="Your Message" required></textarea>
              </div>
              <div class="col-12">
                <button type="submit" class="btn btn-custom">Send Message</button>
              </div>
            </div>
          </form>
        </div>
      `;
      
      document.querySelector('.contact-form').addEventListener('submit', function(e) {
        e.preventDefault();
        alert('Thank you for your message! We will get back to you soon.');
        getDefaultMeals();
      });
    });

    // وظائف مساعدة للتحميل
    function showLoading() {
      document.querySelector('.sk-fading-circle').style.display = 'block';
    }

    function hideLoading() {
      document.querySelector('.sk-fading-circle').style.display = 'none';
    }
    