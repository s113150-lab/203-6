document.addEventListener('DOMContentLoaded', () => {
    // Game elements
    const gameBoard = document.getElementById('game-board');
    const movesCountSpan = document.getElementById('moves-count');
    const restartBtn = document.getElementById('restart-btn');

    // Modal elements
    const modal = document.getElementById('win-modal');
    const finalMovesSpan = document.getElementById('final-moves');
    const playAgainBtn = document.getElementById('play-again-btn');

    const emojis = ['\ud83c\udf4e', '\ud83c\udf4f', '\ud83c\udf51', '\ud83c\udf52', '\ud83c\udf4a', '\ud83c\udf49', '\ud83c\udf47', '\ud83c\udf53'];
    let flippedCards = [];
    let matchedPairs = 0;
    let moves = 0;
    let lockBoard = false;

    // --- Audio API Setup ---
    let audioCtx;

    function initAudio() {
        if (!audioCtx) {
            try {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                console.error("Web Audio API is not supported in this browser");
            }
        }
    }

    function playSound(type) {
        if (!audioCtx) return;

        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        if (type === 'flip') {
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(440.0, audioCtx.currentTime); // A5
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        } else if (type === 'match') {
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
            gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
            setTimeout(() => {
                oscillator.frequency.setValueAtTime(659.25, audioCtx.currentTime); // E5
            }, 100);
            setTimeout(() => {
                oscillator.frequency.setValueAtTime(783.99, audioCtx.currentTime); // G5
            }, 200);
        }

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + (type === 'match' ? 0.3 : 0.1));
    }
    // --- End Audio API Setup ---

    function shuffle(array) {
        array.sort(() => 0.5 - Math.random());
    }

    function createBoard() {
        // Hide modal if it was visible
        modal.classList.remove('visible');

        gameBoard.innerHTML = '';
        moves = 0;
        matchedPairs = 0;
        movesCountSpan.textContent = moves;
        flippedCards = [];
        lockBoard = false;

        const cardEmojis = [...emojis, ...emojis];
        shuffle(cardEmojis);

        cardEmojis.forEach(emoji => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.emoji = emoji;

            card.innerHTML = `
                <div class="card-face card-back"></div>
                <div class="card-face card-front">${emoji}</div>
            `;

            card.addEventListener('click', handleCardClick);
            gameBoard.appendChild(card);
        });
    }

    function handleCardClick(e) {
        // Initialize and resume AudioContext on first user interaction
        if (!audioCtx) initAudio();
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        if (lockBoard) return;
        const clickedCard = e.currentTarget;
        if (clickedCard === flippedCards[0] || clickedCard.classList.contains('flipped')) return;

        playSound('flip');
        clickedCard.classList.add('flipped');
        flippedCards.push(clickedCard);

        if (flippedCards.length === 2) {
            updateMoves();
            checkForMatch();
        }
    }

    function updateMoves() {
        moves++;
        movesCountSpan.textContent = moves;
    }

    function checkForMatch() {
        lockBoard = true;
        const [card1, card2] = flippedCards;

        if (card1.dataset.emoji === card2.dataset.emoji) {
            playSound('match');
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            resetFlippedCards();
            checkWinCondition();
        } else {
            setTimeout(() => {
                card1.classList.remove('flipped');
                card2.classList.remove('flipped');
                resetFlippedCards();
            }, 1200);
        }
    }

    function resetFlippedCards() {
        flippedCards = [];
        lockBoard = false;
    }

    function checkWinCondition() {
        if (matchedPairs === emojis.length) {
            setTimeout(() => {
                finalMovesSpan.textContent = moves;
                modal.classList.add('visible');
            }, 700);
        }
    }

    // Event Listeners
    restartBtn.addEventListener('click', createBoard);
    playAgainBtn.addEventListener('click', createBoard);

    // Initial game setup
    createBoard();
});
