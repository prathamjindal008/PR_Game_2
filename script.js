 const game = document.getElementById("game");
        const scoreEl = document.getElementById("score");
        const timeEl = document.getElementById("time");
        const comboEl = document.getElementById("combo");
        const hammer = document.getElementById("hammer");
        const pauseBtn = document.getElementById("pauseBtn");

        let score = 0;
        let timeLeft = 30;
        let timer;
        let playing = false;
        let paused = false;
        let speedMin = 400;
        let speedMax = 900;
        let lastHole = null;

        let combo = 0;
        let multiplier = 1;
        let comboTimeout;

        const holes = [];


        for (let i = 0; i < 9; i++) {
            const hole = document.createElement("div");
            hole.className = "hole";

            const mole = document.createElement("div");
            mole.className = "mole";

            hole.appendChild(mole);
            game.appendChild(hole);
            holes.push(hole);

            hole.addEventListener("click", () => {
                if (!playing || paused || !hole.classList.contains("up")) return;

                combo++;
                multiplier = Math.floor(combo / 3) + 1;

                score += multiplier;
                scoreEl.textContent = score;
                comboEl.textContent = `🔥 Combo x${multiplier}`;

                document.body.classList.add("shake");
                setTimeout(() => document.body.classList.remove("shake"), 80);

                mole.classList.add("hit");

                clearTimeout(comboTimeout);
                comboTimeout = setTimeout(resetCombo, 1000);

                setTimeout(() => {
                    hole.classList.remove("up");
                    mole.classList.remove("hit");
                }, 220);
            });
        }

        function randomHole() {
            const hole = holes[Math.floor(Math.random() * holes.length)];
            if (hole === lastHole) return randomHole();
            lastHole = hole;
            return hole;
        }

        function peep() {
            if (!playing || paused) return;
            const hole = randomHole();
            hole.classList.add("up");

            const time = Math.random() * (speedMax - speedMin) + speedMin;
            setTimeout(() => {
                hole.classList.remove("up");
                if (playing && !paused) peep();
            }, time);
        }

        function startGame() {
            clearInterval(timer);
            score = 0;
            combo = 0;
            multiplier = 1;
            timeLeft = 30;
            playing = true;
            paused = false;
            pauseBtn.textContent = "Pause";

            scoreEl.textContent = score;
            timeEl.textContent = timeLeft;
            comboEl.textContent = "";

            peep();
            timer = setInterval(tick, 1000);
        }

        function togglePause() {
            if (!playing) return;
            paused = !paused;
            pauseBtn.textContent = paused ? "Resume" : "Pause";
        }

        function tick() {
            if (paused) return;
            timeLeft--;
            timeEl.textContent = timeLeft;
            if (timeLeft <= 0) endGame();
        }

        function endGame() {
            playing = false;
            clearInterval(timer);
            saveScore(score);
            loadScores();

        }

        function resetCombo() {
            combo = 0;
            multiplier = 1;
            comboEl.textContent = "";
        }

        function saveScore(score) {
            const scores = JSON.parse(localStorage.getItem("rackScores")) || [];
            scores.push(score);
            scores.sort((a, b) => b - a);
            localStorage.setItem("rackScores", JSON.stringify(scores.slice(0, 5)));
        }

        function loadScores() {
            const list = document.getElementById("scores");
            list.innerHTML = "";
            const scores = JSON.parse(localStorage.getItem("rackScores")) || [];
            scores.forEach(s => {
                const li = document.createElement("li");
                li.textContent = s;
                list.appendChild(li);
            });
        }
        loadScores();

        document.addEventListener("mousemove", e => {
            hammer.style.left = e.clientX - 30 + "px";
            hammer.style.top = e.clientY - 30 + "px";
        });

        document.addEventListener("mousedown", () => hammer.classList.add("swing"));
        document.addEventListener("mouseup", () => hammer.classList.remove("swing"));