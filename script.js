// Data for brands and years
const brands = [
    'Audi', 'Mercedes-Benz', 'BMW', 'Ford', 'Honda', 'Toyota', 'Nissan', 'Hyundai', 'Kia', 'Chevrolet',
    'Volkswagen', 'Tesla', 'Porsche', 'Jeep', 'Lexus', 'Subaru', 'Volvo', 'Mazda', 'Ferrari', 'Lamborghini'
];

const years = Array.from({length: 21}, (_, i) => 2005 + i);

let cars = [];

// Function to generate the full dataset of 400 cars
function generateCarsData() {
    const generatedCars = [];
    let carIdCounter = 1;
    brands.forEach(brand => {
        years.forEach(year => {
            const randomModel = `${brand.slice(0, 2).toUpperCase()}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${year}`;
            const randomPrice = Math.floor(Math.random() * (150000 - 20000 + 1)) + 20000;
            
            const brandName = brand.split('-')[0].toLowerCase();
            const image = `/img/${brandName}${year}.jpeg`;

            const status = year <= 2014 ? 'used' : 'new';
            
            generatedCars.push({
                id: carIdCounter++,
                brand,
                model: randomModel,
                year,
                price: randomPrice,
                image,
                status,
                description: `Experience the power and elegance of the new ${brand} ${randomModel}.`
            });
        });
    });
    return generatedCars;
}

// Function to load or generate car data
function loadCarsData() {
    const storedCars = localStorage.getItem('allCarsData');
    if (storedCars) {
        // If data exists in localStorage, parse and use it
        cars = JSON.parse(storedCars);
    } else {
        // If not, generate new data and store it
        cars = generateCarsData();
        localStorage.setItem('allCarsData', JSON.stringify(cars));
    }
}

let currentPage = 1;
const carsPerPage = 12;
let currentFilteredCars = [];

function generateCarCard(car) {
    return `
        <div class="col-lg-4 col-md-6 car-card-item" data-brand="${car.brand}" data-year="${car.year}" data-status="${car.status}">
            <div class="card h-100 shadow-sm rounded-3 car-card">
                <div class="overflow-hidden rounded-top">
                    <img src="${car.image}" class="card-img-top" alt="${car.brand} ${car.model}">
                </div>
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title fw-bold text-primary">${car.brand} ${car.model} (${car.year})</h5>
                    <p class="card-text text-muted">${car.description}</p>
                    <div class="mt-auto d-flex justify-content-between align-items-center">
                        <span class="price">${car.price.toLocaleString()} $</span>
                        <a href="car-details.html?id=${car.id}" class="btn btn-outline-primary rounded-pill">Details</a>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function generateOfferCard(car) {
    const discount = Math.floor(Math.random() * (25 - 10 + 1)) + 10;
    const discountedPrice = car.price * (1 - (discount / 100));

    return `
        <div class="col-lg-4 col-md-6">
            <div class="card h-100 shadow-lg rounded-3 offer-card">
                <span class="offer-badge">-${discount}%</span>
                <div class="overflow-hidden rounded-top">
                    <img src="${car.image}" class="card-img-top" alt="${car.brand} ${car.model}">
                </div>
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title fw-bold">${car.brand} ${car.model} (${car.year})</h5>
                    <p class="card-text text-muted">${car.description}</p>
                    <div class="mt-auto d-flex justify-content-between align-items-center">
                        <div>
                            <p class="mb-0 original-price">${car.price.toLocaleString()} $</p>
                            <p class="mb-0 discounted-price">${Math.round(discountedPrice).toLocaleString()} $</p>
                        </div>
                        <a href="car-details.html?id=${car.id}" class="btn btn-primary rounded-pill">Details</a>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function displayCars(containerId, carList) {
    const container = document.getElementById(containerId);
    if (container) {
        if (containerId === 'all-cars-list') {
            const start = (currentPage - 1) * carsPerPage;
            const end = start + carsPerPage;
            const carsToDisplay = carList.slice(start, end);

            container.innerHTML = carsToDisplay.map(generateCarCard).join('');
            renderPagination(carList.length);
        } else {
            container.innerHTML = carList.map(generateCarCard).join('');
        }
    }
}

function displayOffers(containerId, offerList) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = offerList.map(generateOfferCard).join('');
    }
}

function renderPagination(totalCars) {
    const paginationControls = document.getElementById('pagination-controls');
    if (!paginationControls) return;

    const totalPages = Math.ceil(totalCars / carsPerPage);
    paginationControls.innerHTML = '';

    const prevLi = document.createElement('li');
    prevLi.classList.add('page-item');
    if (currentPage === 1) prevLi.classList.add('disabled');
    prevLi.innerHTML = `<a class="page-link" href="#">Previous</a>`;
    prevLi.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentPage > 1) {
            currentPage--;
            filterCars();
        }
    });
    paginationControls.appendChild(prevLi);

    for (let i = 1; i <= totalPages; i++) {
        const li = document.createElement('li');
        li.classList.add('page-item');
        if (i === currentPage) {
            li.classList.add('active');
        }
        li.innerHTML = `<a class="page-link" href="#" data-page="${i}">${i}</a>`;
        li.addEventListener('click', (e) => {
            e.preventDefault();
            currentPage = i;
            filterCars();
        });
        paginationControls.appendChild(li);
    }

    const nextLi = document.createElement('li');
    nextLi.classList.add('page-item');
    if (currentPage === totalPages) nextLi.classList.add('disabled');
    nextLi.innerHTML = `<a class="page-link" href="#">Next</a>`;
    nextLi.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentPage < totalPages) {
            currentPage++;
            filterCars();
        }
    });
    paginationControls.appendChild(nextLi);
}

function populateDropdowns() {
    const brandFilter = document.getElementById('brand-filter');
    const yearFilter = document.getElementById('year-filter');

    if (brandFilter) {
        brands.forEach(brand => {
            const option = document.createElement('option');
            option.value = brand;
            option.textContent = brand;
            brandFilter.appendChild(option);
        });
    }

    if (yearFilter) {
        years.slice().reverse().forEach(year => {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            yearFilter.appendChild(option);
        });
    }
}

function filterCars() {
    const brand = document.getElementById('brand-filter').value;
    const year = document.getElementById('year-filter').value;
    const budget = document.getElementById('budget-filter').value;
    const status = document.getElementById('status-filter').value;
    const sort = document.getElementById('sort-filter').value;
    
    const filtered = cars.filter(car => {
        const isBrandMatch = brand === 'All Brands' || car.brand === brand;
        const isYearMatch = year === 'All Years' || car.year.toString() === year;
        const isStatusMatch = status === 'All Statuses' || car.status === status;
        
        let isBudgetMatch = false;
        if (budget === 'All Budgets') {
            isBudgetMatch = true;
        } else if (budget === 'under50' && car.price < 50000) {
            isBudgetMatch = true;
        } else if (budget === '50to100' && car.price >= 50000 && car.price <= 100000) {
            isBudgetMatch = true;
        } else if (budget === 'over100' && car.price > 100000) {
            isBudgetMatch = true;
        }

        return isBrandMatch && isYearMatch && isStatusMatch && isBudgetMatch;
    });

    if (sort !== 'none') {
        filtered.sort((a, b) => {
            if (sort === 'price-asc') return a.price - b.price;
            if (sort === 'price-desc') return b.price - a.price;
            if (sort === 'year-asc') return b.year - a.year;
            if (sort === 'year-desc') return a.year - b.year;
            return 0;
        });
    }

    currentFilteredCars = filtered;
    displayCars('all-cars-list', currentFilteredCars);
}

function renderCarDetails(car) {
    const container = document.getElementById('car-details-content');
    if (!container) return;

    container.innerHTML = `
        <div class="col-lg-7">
            <img src="${car.image}" class="img-fluid rounded-3 shadow-lg" alt="${car.brand} ${car.model}">
        </div>
        <div class="col-lg-5">
            <div class="p-4">
                <h1 class="display-5 fw-bold text-primary">${car.brand} ${car.model}</h1>
                <p class="lead text-muted">${car.description}</p>
                <hr>
                <div class="row g-3 mb-4">
                    <div class="col-md-6">
                        <p class="fw-bold mb-1">Price:</p>
                        <span class="h4 text-danger">${car.price.toLocaleString()} $</span>
                    </div>
                    <div class="col-md-6">
                        <p class="fw-bold mb-1">Status:</p>
                        <span class="h4 text-${car.status === 'new' ? 'success' : 'warning'}">${car.status.toUpperCase()}</span>
                    </div>
                    <div class="col-md-6">
                        <p class="fw-bold mb-1">Year:</p>
                        <span class="h4">${car.year}</span>
                    </div>
                    <div class="col-md-6">
                        <p class="fw-bold mb-1">Brand:</p>
                        <span class="h4">${car.brand}</span>
                    </div>
                </div>
                <button class="btn btn-primary btn-lg rounded-pill px-5"><i class="fas fa-phone-alt me-2"></i>Contact for Inquiry</button>
            </div>
        </div>
    `;
    document.getElementById('car-title').textContent = `${car.brand} ${car.model} - Details`;
}


document.addEventListener('DOMContentLoaded', () => {
    loadCarsData(); // Load or generate the data first

    if (document.getElementById('car-list')) {
        const newestCars = cars.slice().sort((a, b) => b.year - a.year).slice(0, 10);
        displayCars('car-list', newestCars);

        const offers = cars.filter(car => car.status === 'new' && car.year >= 2019).sort(() => 0.5 - Math.random()).slice(0, 6);
        displayOffers('offer-list', offers);

        const usedCars = cars.filter(car => car.status === 'used').sort(() => 0.5 - Math.random()).slice(0, 6);
        displayCars('used-car-list', usedCars);
        
        window.addEventListener('scroll', function() {
            var navbar = document.querySelector('.transparent-navbar');
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });

    } else if (document.getElementById('all-cars-list')) {
        populateDropdowns();
        filterCars();

        const filtersToWatch = [
            document.getElementById('brand-filter'), 
            document.getElementById('year-filter'), 
            document.getElementById('budget-filter'), 
            document.getElementById('status-filter'), 
            document.getElementById('sort-filter')
        ];

        filtersToWatch.forEach(filter => {
            if (filter) {
                filter.addEventListener('change', () => {
                    currentPage = 1; 
                    filterCars();
                });
            }
        });

    } else if (document.getElementById('car-details-content')) {
        const urlParams = new URLSearchParams(window.location.search);
        const carId = urlParams.get('id');

        if (carId) {
            const car = cars.find(c => c.id.toString() === carId);
            if (car) {
                renderCarDetails(car);
            } else {
                document.getElementById('car-details-content').innerHTML = `
                    <div class="col-12 text-center py-5">
                        <h2 class="text-danger">Car Not Found!</h2>
                        <p>The car you are looking for does not exist.</p>
                    </div>
                `;
            }
        }
    }
});