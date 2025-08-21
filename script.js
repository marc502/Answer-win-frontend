// Elements
const startDiv = document.getElementById("startDiv");
const startBtn = document.getElementById("startBtn");
const quizDiv = document.getElementById("quizDiv");
const questionsDiv = document.getElementById("questions");
const submitQuiz = document.getElementById("submitQuiz");
const boxesDiv = document.getElementById("boxesDiv");
const boxContainer = document.getElementById("boxContainer");
const shareDiv = document.getElementById("shareDiv");

let selectedQuestions = [];
let attempts = 0;

// Fetch random questions from backend
async function fetchQuestions() {
  try {
    const res = await fetch("http://localhost:5000/api/quiz/random");
    selectedQuestions = await res.json();

    questionsDiv.innerHTML = "";
    selectedQuestions.forEach((q, i) => {
      const div = document.createElement("div");
      div.className = "question-box"; // CSS class for styling
      div.innerHTML = `
        <p class="question-text">${q.q}</p>
        <input id="q${i}" class="answer-input" placeholder="Your answer">
      `;
      questionsDiv.appendChild(div);
    });
  } catch (err) {
    alert("❌ Cannot fetch questions from server. Is backend running?");
    console.error(err);
  }
}

// Start button
startBtn.onclick = async () => {
  startDiv.classList.add("hidden");
  quizDiv.classList.remove("hidden");
  await fetchQuestions();
};

// Submit quiz
submitQuiz.onclick = () => {
  const correct = selectedQuestions.every((q, i) =>
    document.getElementById(`q${i}`).value.trim().toLowerCase() === q.a.toLowerCase()
  );

  if (correct) {
    quizDiv.classList.add("hidden");
    renderBoxes();
    boxesDiv.classList.remove("hidden");
  } else {
    alert("❌ Incorrect answers! Please try again.");
    startDiv.classList.remove("hidden");
    quizDiv.classList.add("hidden");
  }
};

// Render 6 boxes with 3 correct
function renderBoxes() {
  boxContainer.innerHTML = "";
  attempts = 0;

  // Three correct boxes: indexes 1, 2, 4 (zero-indexed)
  const correctBoxes = [1, 2, 4];

  for (let i = 0; i < 6; i++) {
    const box = document.createElement("div");
    box.className = "box";
    box.innerHTML = `
      <div class="front">?</div>
      <div class="back">${correctBoxes.includes(i) ? "💰 $100" : ""}</div>
    `;
    box.onclick = () => pickBox(i, box, correctBoxes);
    boxContainer.appendChild(box);
  }
}

// Pick a box
function pickBox(index, boxEl, correctBoxes) {
  attempts++;
  boxEl.classList.add("flip");

  if (correctBoxes.includes(index)) {
    // Immediate navigation to share page
    boxesDiv.classList.add("hidden");
    shareDiv.classList.remove("hidden");
    alert("🎉 Congratulations! You won $100!");
  } else if (attempts >= 3) { // 3 wrong attempts allowed
    alert("❌ Sorry, you failed! Returning to start.");
    boxesDiv.classList.add("hidden");
    startDiv.classList.remove("hidden");
  } else {
    alert(`❌ Wrong box! You have ${3 - attempts} attempts left.`);
  }
}
