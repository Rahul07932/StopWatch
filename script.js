document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const display = document.getElementById('display');
    const startStopBtn = document.getElementById('startStop');
    const lapBtn = document.getElementById('lap');
    const resetBtn = document.getElementById('reset');
    const lapsContainer = document.getElementById('laps');
    const lapCountEl = document.getElementById('lapCount');
    const playIcon = startStopBtn.querySelector('.play-icon');
    const stopIcon = startStopBtn.querySelector('.stop-icon');
    
    // State
    let startTime;
    let elapsedTime = 0;
    let timerInterval;
    let isRunning = false;
    let lapTimes = [];
    let animationFrameId;

    // Format time in hh:mm:ss.mmm format with smooth animation
    function formatTime(ms) {
        const date = new Date(ms);
        const hours = String(date.getUTCHours()).padStart(2, '0');
        const minutes = String(date.getUTCMinutes()).padStart(2, '0');
        const seconds = String(date.getUTCSeconds()).padStart(2, '0');
        const milliseconds = String(Math.floor(date.getUTCMilliseconds() / 10)).padStart(2, '0');
        
        // Highlight milliseconds for better visual feedback
        return `${hours}:${minutes}:<span class="time-segment">${seconds}</span>.<span class="milliseconds">${milliseconds}</span>`;
    }

    // Update the display with smooth animation
    function updateDisplay() {
        // Cancel any pending animation frame to prevent memory leaks
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }
        
        // Use requestAnimationFrame for smoother animations
        animationFrameId = requestAnimationFrame(() => {
            display.innerHTML = formatTime(elapsedTime);
        });
    }

    // Toggle between start and stop states
    function toggleStartStop() {
        if (isRunning) {
            // Stop the timer
            clearInterval(timerInterval);
            startStopBtn.querySelector('span').textContent = 'Start';
            startStopBtn.classList.remove('running');
            lapBtn.disabled = true;
            
            // Toggle icons
            playIcon.style.display = 'block';
            stopIcon.style.display = 'none';
            
            // Add pulse animation to reset button
            resetBtn.classList.add('pulse');
            setTimeout(() => resetBtn.classList.remove('pulse'), 1000);
        } else {
            // Start the timer
            startTime = Date.now() - elapsedTime;
            timerInterval = setInterval(updateTime, 10);
            startStopBtn.querySelector('span').textContent = 'Stop';
            startStopBtn.classList.add('running');
            lapBtn.disabled = false;
            
            // Toggle icons
            playIcon.style.display = 'none';
            stopIcon.style.display = 'block';
            
            // Add pulse animation to start button
            startStopBtn.classList.add('pulse');
            setTimeout(() => startStopBtn.classList.remove('pulse'), 1000);
        }
        isRunning = !isRunning;
        
        // Update button states
        updateButtonStates();
    }

    // Update the elapsed time
    function updateTime() {
        const currentTime = Date.now();
        elapsedTime = currentTime - startTime;
        updateDisplay();
    }

    // Add a lap time
    function addLap() {
        if (!isRunning) return;
        
        // Create lap time object
        const lapTime = {
            id: Date.now(),
            time: elapsedTime,
            formattedTime: formatTime(elapsedTime).replace(/<[^>]*>?/gm, '')
        };
        
        // Add to lap times array
        lapTimes.unshift(lapTime);
        
        // Update lap count
        lapCountEl.textContent = lapTimes.length;
        
        // Create and append lap element
        const lapElement = document.createElement('div');
        lapElement.className = 'lap-item';
        lapElement.dataset.id = lapTime.id;
        lapElement.innerHTML = `
            <span class="lap-number">${lapTimes.length}</span>
            <span class="lap-time">${formatTime(lapTime.time)}</span>
        `;
        
        // Add animation class
        lapElement.classList.add('new-lap');
        setTimeout(() => lapElement.classList.remove('new-lap'), 300);
        
        // Add to container
        if (lapsContainer.firstChild) {
            lapsContainer.insertBefore(lapElement, lapsContainer.firstChild);
        } else {
            lapsContainer.appendChild(lapElement);
        }
        
        // Add pulse animation to lap button
        lapBtn.classList.add('pulse');
        setTimeout(() => lapBtn.classList.remove('pulse'), 500);
        
        // Scroll to top of laps container
        lapsContainer.scrollTop = 0;
    }

    // Reset the stopwatch
    function reset() {
        // Clear timer
        clearInterval(timerInterval);
        
        // Reset state
        isRunning = false;
        elapsedTime = 0;
        lapTimes = [];
        
        // Reset display
        updateDisplay();
        
        // Reset buttons
        startStopBtn.querySelector('span').textContent = 'Start';
        startStopBtn.classList.remove('running');
        lapBtn.disabled = true;
        
        // Reset icons
        playIcon.style.display = 'block';
        stopIcon.style.display = 'none';
        
        // Clear laps
        lapsContainer.innerHTML = '';
        lapCountEl.textContent = '0';
        
        // Update button states
        updateButtonStates();
    }

    // Update button states based on current state
    function updateButtonStates() {
        // Disable lap button when not running
        lapBtn.disabled = !isRunning;
        
        // Disable reset button when running and no laps
        resetBtn.disabled = isRunning && lapTimes.length === 0;
    }
    
    // Add click animation to all buttons
    function addClickAnimation(button) {
        button.classList.add('clicked');
        setTimeout(() => button.classList.remove('clicked'), 200);
    }
    
    // Event listeners with animation
    [startStopBtn, lapBtn, resetBtn].forEach(button => {
        button.addEventListener('mousedown', () => addClickAnimation(button));
        button.addEventListener('touchstart', () => addClickAnimation(button));
    });
    
    startStopBtn.addEventListener('click', toggleStartStop);
    lapBtn.addEventListener('click', addLap);
    resetBtn.addEventListener('click', reset);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            toggleStartStop();
        } else if (e.code === 'KeyL' && isRunning) {
            addLap();
        } else if (e.code === 'KeyR' && !isRunning) {
            reset();
        }
    });
    
    // Initial setup
    updateButtonStates();
    updateDisplay();
    
    // Add loading animation
    document.body.classList.add('loaded');
});
