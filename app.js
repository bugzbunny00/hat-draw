let data = [];
let rolling = false;
let rollInterval = null;
let currentIndex = 0;

const numberDisplay = document.getElementById("numberDisplay");
const winnerName = document.getElementById("winnerName");
const toggleBtn = document.getElementById("toggleBtn");

// Load participant data
async function loadData() {
  try {
    const response = await fetch("names.json");
    if (response.ok) {
      data = await response.json();
      if (data.length > 0) {
        numberDisplay.textContent = data[0].phoneno; // show first number
      }
    } else {
      console.error("Error loading names.json");
    }
  } catch (err) {
    console.error("Error:", err);
  }
}

// Start rolling (cycle through phone numbers)
function startRolling() {
  if (data.length === 0) return alert("No data loaded!");
  rolling = true;
  toggleBtn.textContent = "Stop";
  winnerName.textContent = "";

  rollInterval = setInterval(() => {
    currentIndex = (currentIndex + 1) % data.length;
    numberDisplay.textContent = data[currentIndex].phoneno;
  }, 80); // speed of rolling
}

// Stop rolling and show winner
function stopRolling() {
  rolling = false;
  clearInterval(rollInterval);
  toggleBtn.textContent = "Start";

  const winner = data[currentIndex];
  winnerName.textContent = `🎉 Winner: ${winner.name}! 🎊`;
}

// Toggle function (for both button and spacebar)
function toggleRolling() {
  if (rolling) {
    stopRolling();
  } else {
    startRolling();
  }
}

// Button click
toggleBtn.addEventListener("click", toggleRolling);

// Spacebar control
document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault(); // prevent page scroll
    toggleRolling();
  }
});

// Load data when page starts
loadData();
