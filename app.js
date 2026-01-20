// ----------------- DARK / LIGHT MODE -----------------
const themeToggle = document.getElementById("themeToggle");

// Load saved theme
const savedTheme = localStorage.getItem("theme");

if (savedTheme) {
  document.body.classList.toggle("dark", savedTheme === "dark");
} else {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.body.classList.toggle("dark", prefersDark);
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
});

// ----------------- DAY SWITCHING & CLASS MANAGEMENT -----------------
const classList = document.getElementById("classList");
const todayList = document.getElementById("todayList");
const currentDayText = document.getElementById("currentDay");

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
let selectedDay = new Date().toLocaleDateString("en-US", { weekday: "long" });
if (!days.includes(selectedDay)) selectedDay = "Monday";

currentDayText.textContent = selectedDay;

// Load stored schedule
let schedule = JSON.parse(localStorage.getItem("schedule")) || {};

// ----------------- RENDER DAY VIEW -----------------
function renderClasses(day) {
  classList.innerHTML = "";
  currentDayText.textContent = day;

  if (!schedule[day] || schedule[day].length === 0) {
    classList.innerHTML = "<li>No classes for this day</li>";
    return;
  }

  schedule[day].forEach((cls, index) => {
    const li = document.createElement("li");
    li.style.display = "flex";
    li.style.justifyContent = "space-between";
    li.style.alignItems = "center";

    li.innerHTML = `
      <span>${cls.time} — ${cls.name}</span>
      <button class="delete-btn">🗑</button>
    `;

    li.querySelector(".delete-btn").addEventListener("click", () => {
      deleteClass(day, index);
    });

    classList.appendChild(li);
  });
}


// ----------------- RENDER TODAY'S WIDGET -----------------
function renderTodayClasses() {
  todayList.innerHTML = "";

  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  if (!schedule[today] || schedule[today].length === 0) {
    todayList.innerHTML = "<li>No classes today 🎉</li>";
    return;
  }

  schedule[today].forEach((cls, index) => {
    const li = document.createElement("li");
    li.style.display = "flex";
    li.style.justifyContent = "space-between";
    li.style.alignItems = "center";

    li.innerHTML = `
      <span><strong>${cls.time}</strong> — ${cls.name}</span>
      <button class="delete-btn">🗑</button>
    `;

    li.querySelector(".delete-btn").addEventListener("click", () => {
      deleteClass(today, index);
    });

    todayList.appendChild(li);
  });
}


// ----------------- DAY SWITCHING -----------------
document.querySelectorAll(".day-selector button").forEach(btn => {
  btn.addEventListener("click", () => {
    selectedDay = btn.dataset.day;
    renderClasses(selectedDay);
    renderTodayClasses();
    scheduleClassNotifications(selectedDay);
  });
});

// ----------------- ADD CLASS -----------------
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
  renderTodayClasses();
  scheduleClassNotifications(selectedDay);
});

// ----------------- INITIAL LOAD -----------------
renderClasses(selectedDay);
renderTodayClasses();

document.getElementById("date").textContent =
  new Date().toDateString();

// ----------------- NOTIFICATIONS (PERMISSION) -----------------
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

    scheduleClassNotifications(selectedDay);
  }
});

// ----------------- AUTO SCHEDULE NOTIFICATIONS -----------------
function scheduleClassNotifications(day) {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  if (!schedule[day]) return;

  const now = new Date();

  const dayIndexMap = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6
  };

  const todayIndex = now.getDay();
  const targetDayIndex = dayIndexMap[day];

  let daysUntil = targetDayIndex - todayIndex;
  if (daysUntil < 0) daysUntil += 7;

  schedule[day].forEach(cls => {
    const [hours, minutes] = cls.time.split(":").map(Number);

    const classDate = new Date(now);
    classDate.setDate(now.getDate() + daysUntil);
    classDate.setHours(hours, minutes, 0, 0);

    // 1 minute before (testing)
    const notifyTime = new Date(classDate.getTime() - 1 * 60 * 1000);
    const timeout = notifyTime.getTime() - now.getTime();

    if (timeout > 0) {
      setTimeout(() => {
        new Notification("⏰ Upcoming Class", {
          body: `${cls.name} starts at ${cls.time}`,
          icon: "icon-192.png"
        });
      }, timeout);
    }
  });
}

function deleteClass(day, index) {
  schedule[day].splice(index, 1);

  if (schedule[day].length === 0) {
    delete schedule[day];
  }

  localStorage.setItem("schedule", JSON.stringify(schedule));

  renderClasses(selectedDay);
  renderTodayClasses();
}

// ----------------- SERVICE WORKER -----------------
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("service-worker.js")
    .then(() => console.log("Service Worker Registered"))
    .catch(err => console.error("SW failed", err));
}
