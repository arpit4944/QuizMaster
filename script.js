// Question bank for all 3 categories
const questionsDB = {
    "Computer Science": [
        { q: "What does HTML stand for?", opts: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Machine Language", "Home Tool Markup Language"], ans: 0 },
        { q: "Which CSS property changes the text color of an element?", opts: ["font-color", "text-color", "color", "text-style"], ans: 2 },
        { q: "Which keyword declares a constant variable in JavaScript?", opts: ["var", "const", "let", "static"], ans: 1 },
        { q: "In C programming, which header file is needed for printf()?", opts: ["<stdlib.h>", "<math.h>", "<string.h>", "<stdio.h>"], ans: 3 },
        { q: "Which computer component executes program instructions?", opts: ["RAM", "Hard Disk", "CPU", "Power Supply"], ans: 2 },
        { q: "Which HTML tag inserts a single line break?", opts: ["<break>", "<br>", "<lb>", "<newline>"], ans: 1 },
        { q: "Which data type in C stores a single character?", opts: ["char", "string", "int", "float"], ans: 0 },
        { q: "Which JavaScript method selects an element by its ID?", opts: ["getElementByName()", "querySelectorAll()", "getElementById()", "getElementsByClassName()"], ans: 2 },
        { q: "What does RAM stand for?", opts: ["Read Access Memory", "Random Access Memory", "Run Application Memory", "Rapid Action Memory"], ans: 1 },
        { q: "Which CSS property adds space inside an element's border?", opts: ["margin", "spacing", "border-width", "padding"], ans: 3 }
    ],
    "General Knowledge": [
        { q: "Which is the largest ocean on Earth?", opts: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean"], ans: 2 },
        { q: "In which year did India gain independence?", opts: ["1945", "1947", "1950", "1942"], ans: 1 },
        { q: "What is the capital city of Japan?", opts: ["Kyoto", "Osaka", "Seoul", "Tokyo"], ans: 3 },
        { q: "Which is the longest river in Africa?", opts: ["Nile", "Congo", "Zambezi", "Niger"], ans: 0 },
        { q: "Who wrote the play 'Romeo and Juliet'?", opts: ["Charles Dickens", "William Shakespeare", "Leo Tolstoy", "Mark Twain"], ans: 1 },
        { q: "Which continent has the largest land area?", opts: ["Africa", "North America", "Europe", "Asia"], ans: 3 },
        { q: "How many continents are there on Earth?", opts: ["5", "6", "7", "8"], ans: 2 },
        { q: "Which famous white marble monument is in Agra, India?", opts: ["Taj Mahal", "Hawa Mahal", "India Gate", "Charminar"], ans: 0 },
        { q: "Which country is known as the 'Land of the Rising Sun'?", opts: ["China", "Thailand", "Japan", "Australia"], ans: 2 },
        { q: "What is the official currency of the United Kingdom?", opts: ["Euro", "Dollar", "Pound Sterling", "Franc"], ans: 2 }
    ],
    "Science": [
        { q: "Which of the following shows the correct relationship between inertia and mass?", opts: ["Inertia is directly proportional to mass", "Inertia is inversely proportional to mass", "No effect on each other", "None of the above"], ans: 0 },
        { q: "What is the chemical formula for water?", opts: ["CO2", "H2O", "O2", "NaCl"], ans: 1 },
        { q: "Which planet is known as the Red Planet?", opts: ["Venus", "Jupiter", "Mars", "Saturn"], ans: 2 },
        { q: "Which cell organelle is called the powerhouse of the cell?", opts: ["Nucleus", "Ribosome", "Chloroplast", "Mitochondria"], ans: 3 },
        { q: "What is the SI unit of force?", opts: ["Newton", "Joule", "Watt", "Pascal"], ans: 0 },
        { q: "Which gas do plants absorb for photosynthesis?", opts: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], ans: 2 },
        { q: "At what temperature does pure water boil at standard pressure?", opts: ["90°C", "100°C", "110°C", "80°C"], ans: 1 },
        { q: "Which vitamin is mainly produced in skin from sunlight?", opts: ["Vitamin A", "Vitamin B12", "Vitamin C", "Vitamin D"], ans: 3 },
        { q: "What is the chemical symbol for Gold?", opts: ["Ag", "Gd", "Au", "Go"], ans: 2 },
        { q: "How many bones are in an average adult human body?", opts: ["206", "196", "216", "186"], ans: 0 }
    ]
};

const peers = [
    { name: "Aarav Sharma", quizzes: 5, best: 90, points: 42 },
    { name: "Priya Verma", quizzes: 4, best: 100, points: 36 },
    { name: "Rohan Patel", quizzes: 3, best: 80, points: 24 },
    { name: "Ananya Gupta", quizzes: 2, best: 70, points: 14 }
];

const EXAM_TIME = 600;
let selectedCat = "";
let quizList = [];
let answers = [];
let currentIdx = 0;
let unlockedIdx = 0;
let score = 0;
let quizRunning = false;
let soundOn = true;
let timeLeft = EXAM_TIME;
let timerId = null;

let userName = localStorage.getItem("qm_name") || "CSE Student";
let historyList = JSON.parse(localStorage.getItem("qm_history") || "[]");
let savedList = JSON.parse(localStorage.getItem("qm_saved") || "[]");

const $ = (id) => document.getElementById(id);
const pages = {
    dashboard: $("dashboardPage"),
    exam: $("examPage"),
    result: $("resultPage"),
    revision: $("revisionPage"),
    history: $("historyPage"),
    leaderboard: $("leaderboardPage")
};

function showPage(name, activeTab) {
    Object.values(pages).forEach((p) => p.classList.add("hide"));
    pages[name].classList.remove("hide");
    document.querySelectorAll(".nav-tab").forEach((tab) => {
        tab.classList.toggle("active", tab.dataset.page === (activeTab || name));
    });
}

// Shuffle array randomly using Fisher-Yates
function shuffle(arr) {
    let copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

// Play a short tone when an answer is picked
function playTone(isRight) {
    if (!soundOn) return;
    let AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    let ctx = new AudioCtx();
    let osc = ctx.createOscillator();
    let gain = ctx.createGain();
    osc.frequency.value = isRight ? 620 : 230;
    gain.gain.value = 0.1;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
}

function updateProfile() {
    $("userNameText").textContent = userName;
    let parts = userName.trim().split(" ");
    $("avatarText").textContent = parts.length > 1
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : userName.slice(0, 2).toUpperCase();
}

function updateDashboard() {
    let total = historyList.length;
    let avg = total ? Math.round(historyList.reduce((s, h) => s + h.pct, 0) / total) : 0;
    let best = total ? Math.max(...historyList.map((h) => h.pct)) : 0;

    $("statTotal").textContent = total;
    $("statAvg").textContent = avg + "%";
    $("statBest").textContent = best + "%";
    $("statSaved").textContent = savedList.length;
    $("navSavedCount").textContent = savedList.length;

    if (!total) {
        $("recentBox").innerHTML = '<p class="muted">No quizzes completed yet.</p>';
        return;
    }

    $("recentBox").innerHTML = historyList.slice(0, 3).map((h) => `
        <div class="recent-row">
            <div><strong>${h.cat}</strong><small>${h.date}</small></div>
            <span class="badge teal-badge">${h.score}/${h.total} (${h.pct}%)</span>
        </div>
    `).join("");
}

// Start or restart exam timer
function startTimer() {
    clearInterval(timerId);
    timeLeft = EXAM_TIME;
    drawTimer();
    timerId = setInterval(() => {
        timeLeft--;
        drawTimer();
        if (timeLeft <= 0) finishQuiz(true);
    }, 1000);
}

function drawTimer() {
    let m = String(Math.floor(timeLeft / 60)).padStart(2, "0");
    let s = String(timeLeft % 60).padStart(2, "0");
    $("timerText").textContent = m + ":" + s;

    let deg = Math.round((timeLeft / EXAM_TIME) * 360);
    let color = timeLeft <= 60 ? "#ef4444" : "var(--teal)";
    $("timerRing").style.background = `conic-gradient(${color} ${deg}deg, var(--border) 0deg)`;
    $("timerText").style.color = color;
}

// Start a new quiz in the chosen category
function startQuiz() {
    if (!selectedCat) {
        $("catError").classList.remove("hide");
        showPage("dashboard");
        return;
    }

    quizList = shuffle(questionsDB[selectedCat]);
    answers = new Array(quizList.length).fill(null);
    currentIdx = 0;
    unlockedIdx = 0;
    score = 0;
    quizRunning = true;

    $("examSubject").textContent = selectedCat;
    $("sideMsg").classList.add("hide");

    showPage("exam");
    startTimer();
    renderQuestion();
}

function isSaved(qText) {
    return savedList.some((item) => item.q === qText);
}

// Display the current question, options, and navigation states
function renderQuestion() {
    let item = quizList[currentIdx];
    let picked = answers[currentIdx];
    let done = picked !== null;
    let total = quizList.length;

    $("qBadge").textContent = "Question: " + (currentIdx + 1);
    $("pageCount").textContent = (currentIdx + 1) + " / " + total;
    $("questionText").textContent = item.q;
    $("liveScore").textContent = `Score: ${score} / ${total}`;

    let box = $("optionsBox");
    box.innerHTML = "";
    const keys = ["A", "B", "C", "D"];

    item.opts.forEach((opt, i) => {
        let btn = document.createElement("button");
        btn.className = "opt-btn";
        btn.innerHTML = `<span class="opt-key">${keys[i]}</span><span></span>`;
        btn.querySelectorAll("span")[1].textContent = opt;

        if (done) {
            btn.disabled = true;
            if (i === picked && i === item.ans) btn.classList.add("picked-ok");
            else if (i === picked) btn.classList.add("wrong");
            else if (i === item.ans) btn.classList.add("right");
        } else {
            btn.onclick = () => selectAnswer(i);
        }
        box.appendChild(btn);
    });

    let fb = $("feedbackBox");
    if (done) {
        let right = picked === item.ans;
        fb.className = "feedback " + (right ? "ok" : "bad");
        fb.textContent = right
            ? "Correct! Great job."
            : "Incorrect! Correct answer: " + item.opts[item.ans];
    } else {
        fb.className = "feedback hide";
    }

    let answeredCount = answers.filter((a) => a !== null).length;
    let pct = Math.round((answeredCount / total) * 100);
    $("completedText").textContent = `Completed (${answeredCount}/${total})`;
    $("percentText").textContent = pct + "%";
    $("progressFill").style.width = pct + "%";
    $("unansweredCount").textContent = total - answeredCount;
    $("submitExamBtn").disabled = answeredCount < total;

    $("firstBtn").disabled = currentIdx === 0;
    $("prevBtn").disabled = currentIdx === 0;
    $("palPrev").disabled = currentIdx === 0;
    $("nextBtn").disabled = !done;
    $("nextBtn").textContent = currentIdx === total - 1 ? "Finish Quiz" : "Next Question";
    $("palNext").disabled = !done || currentIdx === total - 1;
    $("lastBtn").disabled = currentIdx === unlockedIdx;

    let saved = isSaved(item.q);
    $("bookmarkBtn").classList.toggle("saved", saved);
    $("bookmarkBtn").innerHTML = saved ? "&#9733;" : "&#9734;";
    $("saveRevBtn").classList.toggle("active-save", saved);
    $("saveRevBtn").textContent = saved ? "Saved for Revision" : "Save for Revision";
    $("quizSavedCount").textContent = quizList.filter((q) => isSaved(q.q)).length;

    renderPalette();
}

// Lock answer, update score, and unlock the next question
function selectAnswer(index) {
    if (answers[currentIdx] !== null) return;
    answers[currentIdx] = index;

    let isRight = index === quizList[currentIdx].ans;
    if (isRight) score++;
    if (currentIdx + 1 < quizList.length && unlockedIdx < currentIdx + 1) {
        unlockedIdx = currentIdx + 1;
    }

    $("sideMsg").classList.add("hide");
    playTone(isRight);
    renderQuestion();
}

function renderPalette() {
    let grid = $("numGrid");
    grid.innerHTML = "";
    quizList.forEach((q, i) => {
        let b = document.createElement("button");
        b.className = "num-btn";
        b.textContent = i + 1;
        if (i === currentIdx) b.classList.add("curr");
        if (answers[i] !== null) b.classList.add(answers[i] === q.ans ? "done-ok" : "done-bad");

        if (i > unlockedIdx) {
            b.disabled = true;
        } else {
            b.onclick = () => {
                currentIdx = i;
                $("sideMsg").classList.add("hide");
                renderQuestion();
            };
        }
        grid.appendChild(b);
    });
}

function toggleBookmark() {
    let item = quizList[currentIdx];
    let idx = savedList.findIndex((s) => s.q === item.q);
    if (idx === -1) {
        savedList.unshift({ cat: selectedCat, q: item.q, ansText: item.opts[item.ans] });
        setSideMsg("Saved to Revision tab.");
    } else {
        savedList.splice(idx, 1);
        setSideMsg("Removed from Revision.");
    }
    localStorage.setItem("qm_saved", JSON.stringify(savedList));
    updateDashboard();
    renderQuestion();
}

function setSideMsg(msg) {
    $("sideMsg").textContent = msg;
    $("sideMsg").classList.remove("hide");
}

// Show final score screen and save attempt to history
function finishQuiz(timeUp) {
    clearInterval(timerId);
    quizRunning = false;

    let total = quizList.length;
    let wrong = total - score;
    let pct = Math.round((score / total) * 100);

    $("doneMsg").textContent = timeUp
        ? "Time is up! Here is your result for " + selectedCat + "."
        : "Quiz completed! Summary for " + selectedCat + ".";
    $("resPercent").textContent = pct + "%";
    $("resTotal").textContent = total;
    $("resCorrect").textContent = score;
    $("resWrong").textContent = wrong;
    $("resScore").textContent = `${score} / ${total}`;

    if (pct >= 90) {
        $("perfTitle").textContent = "Outstanding!";
        $("perfMsg").textContent = "Excellent knowledge of this topic.";
    } else if (pct >= 70) {
        $("perfTitle").textContent = "Great Job!";
        $("perfMsg").textContent = "Strong understanding of the subject.";
    } else if (pct >= 50) {
        $("perfTitle").textContent = "Good Effort!";
        $("perfMsg").textContent = "You passed. A bit more revision will improve your score.";
    } else {
        $("perfTitle").textContent = "Keep Practicing!";
        $("perfMsg").textContent = "Review the basics and try again.";
    }

    historyList.unshift({
        cat: selectedCat,
        score: score,
        total: total,
        pct: pct,
        date: new Date().toLocaleDateString()
    });
    localStorage.setItem("qm_history", JSON.stringify(historyList));
    updateDashboard();
    showPage("result", "exam");
}

function renderRevision() {
    let box = $("revisionBox");
    if (!savedList.length) {
        box.innerHTML = '<p class="muted">No bookmarked questions yet.</p>';
        return;
    }
    box.innerHTML = "";
    savedList.forEach((item, i) => {
        let div = document.createElement("div");
        div.className = "rev-item";
        div.innerHTML = `
            <div class="rev-top">
                <span class="badge">${item.cat}</span>
                <button class="btn btn-outline btn-sm del-btn">Remove</button>
            </div>
            <p><strong>${i + 1}. </strong><span class="rev-q"></span></p>
            <button class="btn btn-purple btn-sm show-btn" style="margin-top:10px">Reveal Answer</button>
            <div class="rev-ans hide"></div>
        `;
        div.querySelector(".rev-q").textContent = item.q;
        let ansDiv = div.querySelector(".rev-ans");
        ansDiv.textContent = "Correct Answer: " + item.ansText;

        div.querySelector(".show-btn").onclick = (e) => {
            let hidden = ansDiv.classList.toggle("hide");
            e.target.textContent = hidden ? "Reveal Answer" : "Hide Answer";
        };
        div.querySelector(".del-btn").onclick = () => {
            savedList.splice(i, 1);
            localStorage.setItem("qm_saved", JSON.stringify(savedList));
            updateDashboard();
            renderRevision();
        };
        box.appendChild(div);
    });
}

function renderHistory() {
    let box = $("historyBox");
    if (!historyList.length) {
        box.innerHTML = '<p class="muted">No quiz history yet.</p>';
        return;
    }
    let rows = historyList.map((h, i) => `
        <tr>
            <td>${i + 1}</td>
            <td><strong>${h.cat}</strong></td>
            <td>${h.date}</td>
            <td>${h.score} / ${h.total}</td>
            <td>${h.pct}%</td>
            <td><span class="badge ${h.pct >= 50 ? "teal-badge" : ""}">${h.pct >= 50 ? "Passed" : "Practice"}</span></td>
        </tr>
    `).join("");

    box.innerHTML = `
        <table>
            <thead><tr><th>#</th><th>Subject</th><th>Date</th><th>Score</th><th>Percent</th><th>Status</th></tr></thead>
            <tbody>${rows}</tbody>
        </table>
    `;
}

function renderLeaderboard() {
    let myPts = historyList.reduce((s, h) => s + h.score, 0);
    let myBest = historyList.length ? Math.max(...historyList.map((h) => h.pct)) : 0;

    let all = [...peers, { name: userName + " (You)", quizzes: historyList.length, best: myBest, points: myPts, me: true }];
    all.sort((a, b) => b.points - a.points);

    $("leaderboardBox").innerHTML = all.map((p, i) => `
        <div class="lb-row ${p.me ? "me" : ""}">
            <div class="lb-left">
                <span class="rank-num">${i + 1}</span>
                <div>
                    <strong>${p.name}</strong>
                    <div class="muted">${p.quizzes} Quizzes &middot; Best: ${p.best}%</div>
                </div>
            </div>
            <strong>${p.points} pts</strong>
        </div>
    `).join("");
}

function canLeaveQuiz() {
    return !quizRunning || confirm("Quiz is not finished yet. Leave anyway?");
}

// Event listeners
document.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.onclick = () => {
        selectedCat = btn.dataset.cat;
        $("catError").classList.add("hide");
        document.querySelectorAll(".cat-btn").forEach((b) => b.classList.toggle("selected", b === btn));
        $("qCountLabel").textContent = questionsDB[selectedCat].length + " / Quiz";
    };
});

document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.onclick = () => {
        let p = tab.dataset.page;
        if (p === "exam") {
            if (quizRunning) showPage("exam");
            else if (selectedCat) startQuiz();
            else {
                showPage("dashboard");
                $("catError").classList.remove("hide");
            }
            return;
        }
        if (!canLeaveQuiz()) return;
        clearInterval(timerId);
        quizRunning = false;
        if (p === "dashboard") { updateDashboard(); showPage("dashboard"); }
        if (p === "revision") { renderRevision(); showPage("revision"); }
        if (p === "history") { renderHistory(); showPage("history"); }
        if (p === "leaderboard") { renderLeaderboard(); showPage("leaderboard"); }
    };
});

$("logoBtn").onclick = (e) => {
    e.preventDefault();
    if (!canLeaveQuiz()) return;
    clearInterval(timerId);
    quizRunning = false;
    updateDashboard();
    showPage("dashboard");
};

$("startBtn").onclick = startQuiz;
$("seeHistoryBtn").onclick = () => { renderHistory(); showPage("history"); };

$("nextBtn").onclick = () => {
    if (answers[currentIdx] === null) return;
    if (currentIdx < quizList.length - 1) {
        currentIdx++;
        renderQuestion();
    } else {
        finishQuiz(false);
    }
};

$("prevBtn").onclick = () => { if (currentIdx > 0) { currentIdx--; renderQuestion(); } };
$("palPrev").onclick = () => { if (currentIdx > 0) { currentIdx--; renderQuestion(); } };
$("palNext").onclick = () => { if (currentIdx < unlockedIdx) { currentIdx++; renderQuestion(); } };
$("firstBtn").onclick = () => { currentIdx = 0; renderQuestion(); };
$("lastBtn").onclick = () => { currentIdx = unlockedIdx; renderQuestion(); };

$("submitExamBtn").onclick = () => finishQuiz(false);
$("restartBtn").onclick = () => { if (confirm("Restart this unfinished quiz?")) startQuiz(); };

$("bookmarkBtn").onclick = toggleBookmark;
$("saveRevBtn").onclick = toggleBookmark;

$("viewSavedBtn").onclick = () => {
    let found = quizList.findIndex((q, i) => i <= unlockedIdx && isSaved(q.q) && i !== currentIdx);
    if (found === -1) found = quizList.findIndex((q, i) => i <= unlockedIdx && isSaved(q.q));
    if (found === -1) { setSideMsg("No bookmarked questions yet."); return; }
    currentIdx = found;
    renderQuestion();
    setSideMsg("Opened bookmarked Q" + (found + 1));
};

$("viewUnansweredBtn").onclick = () => {
    let idx = answers.indexOf(null);
    if (idx === -1) { setSideMsg("All questions answered!"); return; }
    currentIdx = idx;
    renderQuestion();
    setSideMsg("Jumped to Q" + (idx + 1));
};

$("playAgainBtn").onclick = startQuiz;
$("homeBtn").onclick = () => { updateDashboard(); showPage("dashboard"); };

$("clearRevBtn").onclick = () => {
    if (savedList.length && confirm("Clear all saved questions?")) {
        savedList = [];
        localStorage.setItem("qm_saved", "[]");
        updateDashboard();
        renderRevision();
    }
};

$("clearHistBtn").onclick = () => {
    if (historyList.length && confirm("Clear all exam history?")) {
        historyList = [];
        localStorage.setItem("qm_history", "[]");
        updateDashboard();
        renderHistory();
    }
};

$("soundBtn").onclick = () => {
    soundOn = !soundOn;
    $("soundBtn").textContent = soundOn ? "Sound: On" : "Sound: Off";
};

$("themeBtn").onclick = () => {
    let isDark = document.body.classList.toggle("dark");
    $("themeBtn").textContent = isDark ? "Light" : "Dark";
    localStorage.setItem("qm_theme", isDark ? "dark" : "light");
};

$("profileBtn").onclick = () => {
    let n = prompt("Enter your name:", userName);
    if (n && n.trim()) {
        userName = n.trim().slice(0, 22);
        localStorage.setItem("qm_name", userName);
        updateProfile();
        if (!pages.leaderboard.classList.contains("hide")) renderLeaderboard();
    }
};

// Load saved theme and initial UI
if (localStorage.getItem("qm_theme") === "dark") {
    document.body.classList.add("dark");
    $("themeBtn").textContent = "Light";
}
updateProfile();
updateDashboard();
