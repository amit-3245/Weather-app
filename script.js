const apiKey = "0e2260c612f4926747abdf7045927b82";

const cityInput = document.getElementById("cityInput");
const weatherInfo = document.getElementById("weatherInfo");
const forecastDiv = document.getElementById("forecast");
const forecastTitle = document.getElementById("forecastTitle");
const loader = document.getElementById("loader");

/* 🔹 Convert UNIX time to readable time */
function formatTime(timestamp) {
    return new Date(timestamp * 1000).toLocaleTimeString();
}

/* 🔹 Fetch weather by city */
async function getWeather(cityName) {
    const city = cityName || cityInput.value.trim();
    if (!city) return alert("Enter city name");

    loader.classList.remove("hidden");
    weatherInfo.innerHTML = "";
    forecastDiv.innerHTML = "";

    try {
        const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`;

        const [currentRes, forecastRes] = await Promise.all([
            fetch(currentUrl),
            fetch(forecastUrl)
        ]);

        const currentData = await currentRes.json();
        const forecastData = await forecastRes.json();

        displayWeather(currentData);
        displayForecast(forecastData);

    } catch {
        weatherInfo.innerHTML = "City not found";
    } finally {
        loader.classList.add("hidden");
    }
}

/* 🔹 Display current weather */
function displayWeather(data) {
    weatherInfo.innerHTML = `
        <h2>${data.name}</h2>
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
        <p><b>${data.main.temp}°C</b> (${data.weather[0].description})</p>
        <p>Humidity: ${data.main.humidity}%</p>
        <p>Wind: ${data.wind.speed} m/s</p>
        <p>Sunrise: ${formatTime(data.sys.sunrise)}</p>
        <p>Sunset: ${formatTime(data.sys.sunset)}</p>
    `;
}

/* 🔹 Display 5-Day Forecast */
function displayForecast(data) {
    forecastTitle.classList.remove("hidden");

    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    dailyData.forEach(day => {
        const div = document.createElement("div");
        div.innerHTML = `
            <p>${new Date(day.dt_txt).toDateString().slice(0,3)}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
            <p>${day.main.temp}°C</p>
        `;
        forecastDiv.appendChild(div);
    });
}

/* 🔹 Location-based weather */
function getLocationWeather() {
    navigator.geolocation.getCurrentPosition(async position => {
        const { latitude, longitude } = position.coords;

        loader.classList.remove("hidden");

        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`;
        const response = await fetch(url);
        const data = await response.json();

        displayWeather(data);
        loader.classList.add("hidden");
    });
}
