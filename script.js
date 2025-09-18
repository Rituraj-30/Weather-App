const usertab = document.querySelector("[data-user-weather]");
const searchtab = document.querySelector("[data-search-weather]");

const userBox = document.querySelector(".weather-box");
const grantAccessBox = document.querySelector(".location-box");
const searchForm = document.querySelector("[data-search]");
const userInfo = document.querySelector(".userInfo");
const loadingScreen = document.querySelector(".loading-box");
const errorBox = document.querySelector(".error-box");

let currtab = usertab;
const API_KEY = "d1845658f92b31c64bd94f06f7188c9c";

currtab.classList.add("current-tab");
getfromSession();

// Switch tab
function swithctab(clickedtab) {
  if (clickedtab !== currtab) {
    currtab.classList.remove("current-tab");
    currtab = clickedtab;
    currtab.classList.add("current-tab");

    if (!searchForm.classList.contains("active")) {
      userInfo.classList.remove("active");
      grantAccessBox.classList.remove("active");
      errorBox.classList.remove("active");
      searchForm.classList.add("active");
    } else {
      searchForm.classList.remove("active");
      userInfo.classList.remove("active");
      errorBox.classList.remove("active");
      getfromSession();
    }
  }
}

usertab.addEventListener("click", () => swithctab(usertab));
searchtab.addEventListener("click", () => swithctab(searchtab));

function getfromSession() {
  const localcordinates = sessionStorage.getItem("user-coordinates");

  if (!localcordinates) {
    grantAccessBox.classList.add("active");
  } else {
    const corrdinate = JSON.parse(localcordinates);
    fetchuserWeatherInfo(corrdinate);
  }
}

//  error 
function showError(message = "❌ Failed to fetch weather data. Please try again.") {
  loadingScreen.classList.remove("active");
  userInfo.classList.remove("active");
  grantAccessBox.classList.remove("active");
  errorBox.classList.add("active");
  errorBox.querySelector("p").innerText = message;
}

async function fetchuserWeatherInfo(coordinates) {
  const { lat, lon } = coordinates;
  grantAccessBox.classList.remove("active");
  loadingScreen.classList.add("active");
  errorBox.classList.remove("active");

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await res.json();

    if (data.cod !== 200) {
      showError(data.message || "Location not found");
      return;
    }

    loadingScreen.classList.remove("active");
    userInfo.classList.add("active");
    document.querySelector(".weather-box").style.display = "flex"; 
    renederInfo(data);
  } catch (err) {
    showError("❌ Network error. Please try again.");
  }
}

function renederInfo(data) {
  const cityname = document.querySelector("[data-city-name]");
  const countryIcon = document.querySelector("[data-country-icon]");
  const desc = document.querySelector("[data-weatherDesc]");
  const weatherIcon = document.querySelector("[data-weatherIcon]");
  const temp = document.querySelector("[data-temp]");
  const windspeedSpeed = document.querySelector("[data-windspeed]");
  const cloud = document.querySelector("[data-cloud]");
  const Humidity = document.querySelector("[data-Humidity]");

  cityname.innerText = data?.name;
  countryIcon.src = `https://flagcdn.com/144x108/${data?.sys?.country.toLowerCase()}.png`;
  desc.innerText = data?.weather?.[0]?.description;
  weatherIcon.src = `https://openweathermap.org/img/w/${data?.weather?.[0].icon}.png`;
  temp.innerText = `${data?.main?.temp} °C`;
  windspeedSpeed.innerText = `${data?.wind?.speed} m/s`;
  Humidity.innerText = `${data?.main?.humidity}%`;
  cloud.innerText = `${data?.clouds?.all}%`;
}

// Location
function getlocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(showPosition);
  } else {
    showError("❌ Geolocation not supported in your browser.");
  }
}

function showPosition(position) {
  const usercordinates = {
    lat: position.coords.latitude,
    lon: position.coords.longitude,
  };
  sessionStorage.setItem("user-coordinates", JSON.stringify(usercordinates));
  fetchuserWeatherInfo(usercordinates);
}

const grantAccessbtn = document.querySelector("[data-grantAccess]");
grantAccessbtn.addEventListener("click", getlocation);

// Search city
const searchInput = document.querySelector("[data-search-input]");
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  let cityname = searchInput.value;
  if (cityname === "") return;
  fetchSearchWeatherinfo(cityname);
});

async function fetchSearchWeatherinfo(city) {
  loadingScreen.classList.add("active");
  userInfo.classList.remove("active");
  grantAccessBox.classList.remove("active");
  errorBox.classList.remove("active");

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    const data = await res.json();

    if (data.cod !== 200) {
      showError("❌ City not found. Please try again.");
      return;
    }

    loadingScreen.classList.remove("active");
    userInfo.classList.add("active");
    document.querySelector(".weather-box").style.display = "flex"; 
    renederInfo(data);
  } catch (err) {
    showError("❌ Network error. Please try again.");
  }
}
