// Global variables
let targetText = "";
let keydownListener = null;
let inputListener = null;
let startTime = null;
let isTypingStarted = false;


async function getRandomQuote() {
    try {
        const response = await fetch('https://api.api-ninjas.com/v1/quotes', {
            headers: {
                'X-Api-Key': 'PjPULrXo2tY91rcE9N1iBw==m85jBMhK3mik57UB'
            }
        });
        const data = await response.json();
        return data[0].quote;
    } catch (error) {
        console.error("Error Fetching Quote", error);
        return "Failed to load quote. Try again later.";
    }
}

async function loadQuote() {
    const typingPara = document.querySelector("p");
    const textarea = document.querySelector("textarea");

    // Remove existing event listeners if they exist
    if (keydownListener) {
        document.removeEventListener("keydown", keydownListener);
    }
    if (inputListener) {
        textarea.removeEventListener("input", inputListener);
    }

    const quoteText = await getRandomQuote();
    typingPara.textContent = quoteText;

    // Reset global variables
    targetText = quoteText;
    textarea.value = ""; // Clear textarea

    startTime = null;
    isTypingStarted = false;

    // MAIN FIX: Use input event instead of keydown for accurate syncing
    inputListener = function () {
        // Start timer on first input (if not already started)
        if (!isTypingStarted && textarea.value.length > 0) {
            startTime = Date.now();
            isTypingStarted = true;
        }

        if (textarea.value.length === 0 && isTypingStarted) {
            startTime = null;
            isTypingStarted = false;
        }
        updateDisplay();
    };

    // Add input event listener to textarea
    textarea.addEventListener("input", inputListener);

    // Optional: Keep keydown for special key handling (like preventing certain keys)
    keydownListener = function (event) {
        let key = event.key;

        // Handle special keys if needed
        if (key.length !== 1 && key !== "Backspace") {
            return;
        }

        // Let the input event handle the actual logic
        // This keydown is just for logging or special handling
        console.log("Key pressed:", key);
    };

    document.addEventListener("keydown", keydownListener);

    // Initialize display
    updateDisplay();
}

function wpm() {
    // If typing hasn't started, return 0;
    if (!startTime || !isTypingStarted) {
        return 0;
    }

    let currentTime = Date.now();
    let timeElapsed = currentTime - startTime;
    let timeElapsedSec = timeElapsed / 1000;
    let timeElapsedMin = timeElapsedSec / 60;

    const textarea = document.querySelector("textarea");
    let characterTyped = textarea.value.length;
    let words = characterTyped / 5;
    let wpm = words / timeElapsedMin;
    return Math.round(wpm);
}

function accuracy() {
    const textarea = document.querySelector("textarea");
    const userInput = textarea.value;

    if (userInput.length === 0) {
        return 100;
    }

    let correctChar = 0;
    for (let i = 0; i < userInput.length; i++) {
        if (i < targetText.length && userInput[i] === targetText[i]) {
            correctChar++;
        }
    }

    let accuracy = (correctChar / userInput.length) * 100;
    return Math.round(accuracy);
}

function setupButton() {
    const nextButton = document.querySelector(".next");
    if (nextButton) {
        nextButton.addEventListener('click', function () {
            console.log("Next button clicked");
            loadQuote();
        });
    }

    const restartButton = document.querySelector(".restart");
    if (restartButton) {
        restartButton.addEventListener('click', function () {
            const textarea = document.querySelector("textarea");
            textarea.value = "";  // Clearing the textarea

            startTime = null;
            isTypingStarted = false;
            updateDisplay();  // Update display to show clean state

            textarea.focus();  // Focus back to textarea for immediate typing
        });
    }
}

function updateStats() {
    let wordsPerMinute = document.querySelector("#wpm2");
    let currentWPM = wpm();
    wordsPerMinute.innerText = `${currentWPM}WPM`;

    let showAccuracy = document.querySelector("#accuracy2");
    let currentAccuracy = accuracy();
    showAccuracy.innerText = `${currentAccuracy}%`;

    let complement = document.querySelector("#complement");
    if (currentWPM >= 70 ) {
        complement.innerText = "🔥 Excellent! You're a typing master!";
    }
    else if(currentWPM >= 50) {
        complement.innerText = "👍 Great job! Above average typing speed!";
    }
    else {
        complement.innerText = "👌 Good work! Keep practicing to improve!";
    }

}

function updateDisplay() {
    const colorText = document.querySelector('p');
    const textarea = document.querySelector("textarea");

    // CRITICAL FIX: Get the actual content from textarea
    const userInput = textarea.value;
    const currentIndex = userInput.length;
    textarea.focus();

    const showResults = document.querySelector(".results");
    showResults.classList.add("hide");

    let html = '';

    // Compare character by character
    for (let i = 0; i < targetText.length; i++) {
        if (i < userInput.length) {
            // Character has been typed - check if it matches target
            if (userInput[i] === targetText[i]) {
                // Correct character - green
                html += `<span style="color: green;">${targetText[i]}</span>`;
            } else {
                // Wrong character - red with background
                html += `<span style="color: red; background-color: rgba(255, 0, 0, 0.3);">${targetText[i]}</span>`;
            }
        } else if (i === currentIndex) {
            // Current character to type - highlight with cursor
            html += `<span style="background-color: rgba(0, 0, 255, 0.2);">${targetText[i]}</span>`;
        } else {
            // Characters not yet typed - normal
            html += targetText[i];
        }
    }

    colorText.innerHTML = html;

    let currentWPM = wpm();
    let currentWPMDisplay = document.querySelector(".statValue");
    currentWPMDisplay.innerHTML = `<span>${currentWPM}</span> <div>WPM</div>`;
    console.log("WPM: ", currentWPM);

    let currentAccuracy = accuracy();
    let currentAccuracyDisplay = document.querySelector(".accuracyValue");
    currentAccuracyDisplay.innerHTML = `<span>${currentAccuracy} %</span> <div>Accuracy</div>`;
    console.log("Accuracy: ", currentAccuracy + "%");
    console.log(targetText.length);

    if(userInput.length === targetText.length && userInput === targetText) {
        console.log("YOU TYPED THE WHOLE TEXT PERFECTLY");
        showResults.classList.remove("hide");
        updateStats();
        
        setTimeout(() => {
            let focusOnBtn = document.querySelector(".next");
            focusOnBtn.focus();
            console.log("Focus set on Next button");
        }, 100);
    } else if (userInput.length === targetText.length) {
        console.log("You typed the whole text (But with some erros");
        showResults.classList.remove("hide");
        updateStats();

        
        // let focusOnBtn = document.querySelector(".next");
        // focusOnBtn.focus();
        setTimeout(() => {
            let focusOnBtn = document.querySelector(".next");
            focusOnBtn.focus();
            console.log("Focus set on Next button");
        }, 100);
    }

}


// Initialize when DOM is loaded  // This helps to execute the js only after the full loading of html.
document.addEventListener('DOMContentLoaded', function () {
    console.log("DOM loaded, initializing...");
    loadQuote();
    setupButton();
    
});
