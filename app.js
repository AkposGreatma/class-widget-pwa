// ----------------- DAY SWITCHING & CLASS MANAGEMENT -----------------
const classList = document.getElementById("classList");
const currentDayText = document.getElementById("currentDay");

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
let selectedDay = new Date().toLocaleDateString("en-US", { weekday: "long" });
if (!days.includes(selectedDay)) selectedDay = "Monday";

currentDayText.textContent = selectedDay;

// Load stored schedule
let schedule = JSON.parse(localStorage.getItem("schedule")) || {};

// Render classes
function renderClasses(day) {
  classList.innerHTML = "";
  currentDayText.textContent = day;

  if (!schedule[day] || schedule[day].length === 0) {
    classList.innerHTML = "<li>No classes today</li>";
    return;
  }

  schedule[day].forEach(cls => {
    const li = document.createElement("li");
    li.textContent = `${cls.time} — ${cls.name}`;
    classList.appendChild(li);
  });
}

// Day switching buttons
document.querySelectorAll(".day-selector button").forEach(btn => {
  btn.addEventListener("click", () => {
    selectedDay = btn.dataset.day;
    renderClasses(selectedDay);
  });
});

// Add class button
document.getElementById("addClass").addEventListener("click", () => {
  const name = document.getElementById("courseName").value;
  const time = document.getElementById("courseTime").value;

  if (!name || !time) return alert("Please enter course name and time");

  if (!schedule[selectedDay]) schedule[selectedDay] = [];
  schedule[selectedDay].push({ name, time });

  localStorage.setItem("schedule", JSON.stringify(schedule));

  document.getElementById("courseName").value = "";
  document.getElementById("courseTime").value = "";

  renderClasses(selectedDay);
});

// Initial render
renderClasses(selectedDay);


// ----------------- NOTIFICATIONS -----------------
const notifyBtn = document.getElementById("enableNotifications");

notifyBtn.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    alert("This browser does not support notifications");
    return;
  }

  const permission = await Notification.requestPermission();

  if (permission === "granted") {
    new Notification("📚 Class Schedule", {
      body: "Class reminders are now enabled!",
      icon: "icon-192.png"
    });
  }
});

// Simple function to schedule a reminder (minutesFromNow)
function scheduleReminder(title, minutesFromNow) {
  setTimeout(() => {
    new Notification("⏰ Upcoming Class", {
      body: title + " starts soon",
      icon: "icon-192.png"
    });
  }, minutesFromNow * 60 * 1000);
}

// Example: for testing, you can manually schedule one
// scheduleReminder("CSC 401", 1);

// ----------------- SERVICE WORKER -----------------
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("service-worker.js")
    .then(() => console.log("Service Worker Registered"))
    .catch(err => console.error("SW failed", err));
}
