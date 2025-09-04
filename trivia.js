console.log("this is connected") 

/*let sun = document.querySelector("#sun"); // DOM querying?
let body = document.querySelector("body")
sun.onclick = function() { //events onclick
    body.style.backgroundColor = "white" //DOM manipulation color
    body.style.color = "#282828"
    console.log("CLICKED")};

let moon = document.querySelector("#moon");
moon.onclick = function() {
    body.style.backgroundColor = "#282828"
    body.style.color = "white"
    console.log("CLICKED")}; 
    
let randomButton = document.getElementById("randomButton");
randomButton.onclick = function() {

fetch("https://api.jsonbin.io/vs/qs/68afb9e0d0ea881f406cbed")
.then(function(response){
    console.log(response);
    response.json().then(function(data){
        console.log("The data: ", data);
        console.log(data.record[0].title);
    });
});

    */



let askBtn = document.getElementById('askBtn');
let submitBtn = document.getElementById('submitBtn');
let questionDiv = document.getElementById('question');
let feedbackDiv = document.getElementById('feedback');
let choicesDiv = document.getElementById('choices');
let scoreDiv = document.getElementById('score');
let leaderboardList = document.getElementById('leaderboard-list');
let questionCounterDiv = document.getElementById('question-counter');

let currentAnswer = '';
let questions = [];
let usedIndexes = [];
let questionsFetched = false;
let score = 0;
let currentQuestionNumber = 0;
const totalQuestions = 10;

//event: Ask for a  question
askBtn.onclick = async function() {
    feedbackDiv.textContent = '';
    submitBtn.disabled = false;
    askBtn.disabled = true;
    questionDiv.textContent = 'Loading...';
    if (choicesDiv) choicesDiv.innerHTML = '';
    score = 0;
    usedIndexes = [];
    currentQuestionNumber = 0;
    updateScore();
    updateQuestionCounter();
    if (!questionsFetched) {
        try {
            let res = await fetch('https://opentdb.com/api.php?amount=10&category=18&type=multiple');
            let data = await res.json();
            if (data.results && data.results.length > 0) {
                questions = data.results;
                questionsFetched = true;
            } else {
                questionDiv.textContent = 'Out of questions.';
                askBtn.disabled = false;
                return;
            }
        } catch (err) {
            questionDiv.textContent = 'Error loading questions.';
            askBtn.disabled = false;
            return;
        }
    }
    nextQuestion();
}

function updateScore() {
    if (scoreDiv) scoreDiv.textContent = `Score: ${score}`;
}

function updateLeaderboard() {
    let leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
    leaderboardList.innerHTML = '';
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard.slice(0, 10).forEach(entry => {
        let li = document.createElement('li');
        li.textContent = `${entry.name}: ${entry.score}`;
        leaderboardList.appendChild(li);
    });
}

function saveScore(name, score) {
    let leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
    leaderboard.push({ name, score });
    localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
    updateLeaderboard();
}

function updateQuestionCounter() {
    if (questionCounterDiv) questionCounterDiv.textContent = `Question ${currentQuestionNumber}/${totalQuestions}`;
}

function nextQuestion() {
    feedbackDiv.textContent = '';
    submitBtn.disabled = false;
    askBtn.disabled = true;
    questionDiv.textContent = 'Loading...';
    if (choicesDiv) choicesDiv.innerHTML = '';
    updateScore();
    updateQuestionCounter();

    // Pick a random unused question
    if (usedIndexes.length === questions.length) {
        questionDiv.textContent = 'No more questions left! Reload to play again.';
        askBtn.disabled = true;
        submitBtn.disabled = true;
        setTimeout(() => {
            let name = prompt('Game over! Enter your name for the leaderboard:');
            if (name) saveScore(name, score);
        }, 500);
        return;
    }
    let idx;
    do {
        idx = Math.floor(Math.random() * questions.length);
    } while (usedIndexes.includes(idx));
    usedIndexes.push(idx);
    currentQuestionNumber = usedIndexes.length;
    updateQuestionCounter();
    let q = questions[idx];
    let parser = new DOMParser();
    let questionText = parser.parseFromString(q.question, 'text/html').body.textContent;
    questionDiv.textContent = questionText;
    let choices = q.incorrect_answers.map(ans => parser.parseFromString(ans, 'text/html').body.textContent);
    choices.push(parser.parseFromString(q.correct_answer, 'text/html').body.textContent);
    choices = choices.sort(() => Math.random() - 0.5);
    if (choicesDiv) {
        choicesDiv.innerHTML = '';
        choices.forEach(choice => {
            let btn = document.createElement('button');
            btn.textContent = choice;
            btn.className = 'choice-btn';
            btn.onclick = function() {
                let userAnswer = choice.trim().toLowerCase();
                if (userAnswer === currentAnswer) {
                    feedbackDiv.textContent = 'Yay! Correct!';
                    score++;
                    updateScore();
                } else {
                    feedbackDiv.textContent = 'Wrong!';
                }
                Array.from(choicesDiv.children).forEach(b => b.disabled = true);
                setTimeout(nextQuestion, 1000);
            };
            choicesDiv.appendChild(btn);
        });
    }
    currentAnswer = parser.parseFromString(q.correct_answer, 'text/html').body.textContent.trim().toLowerCase();
}

// Initialize leaderboard on load
updateLeaderboard();