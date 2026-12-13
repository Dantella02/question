// ==========================================
// 1. CONFIGURATION (Replace with your Formspree URL to get emailed their answers)
// ==========================================
const FORMSPREE_ENDPOINT = "https://formspree.io/f/maejowgy";

// State to store their choices
const datePlan = {
  activity: "",
  date: "",
  time: ""
};

// ==========================================
// 2. STEP NAVIGATION
// ==========================================
function goToStep(stepNumber) {
  document.querySelectorAll(".step").forEach((step) => {
    step.classList.remove("active");
  });
  document.getElementById(`step${stepNumber}`).classList.add("active");
}

// ==========================================
// 3. RUNAWAY "NO" BUTTON LOGIC
// ==========================================
const noBtn = document.getElementById("no-btn");

function moveNoButton() {
  const padding = 20;
  const maxX = window.innerWidth - noBtn.offsetWidth - padding;
  const maxY = window.innerHeight - noBtn.offsetHeight - padding;

  const randomX = Math.max(padding, Math.floor(Math.random() * maxX));
  const randomY = Math.max(padding, Math.floor(Math.random() * maxY));

  noBtn.style.position = "fixed";
  noBtn.style.left = `${randomX}px`;
  noBtn.style.top = `${randomY}px`;
}

noBtn.addEventListener("mouseover", moveNoButton);
noBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  moveNoButton();
});

// ==========================================
// 4. STEP 2: ACTIVITY / FOOD SELECTION
// ==========================================
document.querySelectorAll(".option-card").forEach((card) => {
  card.addEventListener("click", () => {
    document.querySelectorAll(".option-card").forEach((c) => c.classList.remove("selected"));
    card.classList.add("selected");
    datePlan.activity = card.dataset.choice;
    document.getElementById("step2-error").textContent = "";
  });
});

function confirmActivity() {
  if (!datePlan.activity) {
    document.getElementById("step2-error").textContent = "Pick an option so I know what to plan! 😋";
    return;
  }
  goToStep(3);
}

// ==========================================
// 5. STEP 3: INTERACTIVE CALENDAR & TIME PICKER
// ==========================================
let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function renderCalendar(month, year) {
  const calendarDays = document.getElementById("calendar-days");
  const monthYearLabel = document.getElementById("month-year");
  calendarDays.innerHTML = "";
  monthYearLabel.textContent = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < firstDay; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.classList.add("day-cell", "empty");
    calendarDays.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dayCell = document.createElement("div");
    dayCell.classList.add("day-cell");
    dayCell.textContent = day;

    const cellDate = new Date(year, month, day);
    const formattedDate = `${monthNames[month]} ${day}, ${year}`;

    if (cellDate < today) {
      dayCell.classList.add("past");
    } else {
      if (datePlan.date === formattedDate) {
        dayCell.classList.add("selected");
      }
      dayCell.addEventListener("click", () => {
        document.querySelectorAll(".day-cell").forEach((c) => c.classList.remove("selected"));
        dayCell.classList.add("selected");
        datePlan.date = formattedDate;
        document.getElementById("step3-error").textContent = "";
      });
    }

    calendarDays.appendChild(dayCell);
  }
}

document.getElementById("prev-month").addEventListener("click", () => {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  renderCalendar(currentMonth, currentYear);
});

document.getElementById("next-month").addEventListener("click", () => {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  renderCalendar(currentMonth, currentYear);
});

document.querySelectorAll(".slot-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".slot-btn").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    datePlan.time = btn.dataset.time;
    document.getElementById("step3-error").textContent = "";
  });
});

renderCalendar(currentMonth, currentYear);

// ==========================================
// 6. STEP 4: FINAL SUMMARY, HEARTS & FORM SUBMISSION
// ==========================================
function finishPlan() {
  if (!datePlan.date || !datePlan.time) {
    document.getElementById("step3-error").textContent = "Please pick both a date and a time! 💕";
    return;
  }

  document.getElementById("summary-activity").textContent = datePlan.activity;
  document.getElementById("summary-date").textContent = datePlan.date;
  document.getElementById("summary-time").textContent = datePlan.time;

  goToStep(4);
  startHeartsAnimation();
  sendChoices();
}

function startHeartsAnimation() {
  const container = document.getElementById("hearts-container");
  const hearts = ["❤️", "💖", "💕", "💘", "💗"];

  setInterval(() => {
    const heart = document.createElement("div");
    heart.classList.add("floating-heart");
    heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    heart.style.left = `${Math.random() * 100}vw`;
    heart.style.animationDuration = `${3 + Math.random() * 2}s`;
    container.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 5000);
  }, 300);
}

async function sendChoices() {
  const statusEl = document.getElementById("send-status");

  if (FORMSPREE_ENDPOINT.includes("YOUR_FORM_ID")) {
    statusEl.textContent = "Ready! (Tip: Add your Formspree ID in script.js to receive email alerts)";
    return;
  }

  const eatTime = new Date().toLocaleString("en-KE", {
    timeZone: "Africa/Nairobi",
    dateStyle: "medium",
    timeStyle: "short"
  });

  const formData = new FormData();
  formData.append("Vibe", datePlan.activity);
  formData.append("Date", datePlan.date);
  formData.append("Time", datePlan.time);
  formData.append("Local_Submit_Time_EAT", eatTime);
  formData.append("_subject", `Date Accepted: ${datePlan.activity} on ${datePlan.date}`);

  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: formData
    });

    const result = await response.json();

    if (response.ok) {
      statusEl.textContent = "✅ Sent! Your date plan has been received.";
    } else {
      console.error("Formspree error:", result);
      statusEl.textContent = `Could not send automatically (${result.error || "check form settings"}).`;
    }
  } catch (error) {
    console.error("Network error:", error);
    statusEl.textContent = "Plan locked in! (Offline or network blocked).";
  }
}