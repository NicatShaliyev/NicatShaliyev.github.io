"use strict";

(() => {
    const worldCanvas = document.querySelector("#memory-world");
    const gamePanel = document.querySelector(".voxel-world-panel");
    const memoryStage = document.querySelector("#memory-stage");
    const memoryTitle = document.querySelector("#memory-title");
    const memoryInstruction = document.querySelector("#memory-instruction");
    const worldCounter = document.querySelector("#world-counter");
    const xpEarned = document.querySelector("#xp-earned");
    const progressTrack = document.querySelector("#progress-track");
    const progressFill = document.querySelector("#progress-fill");
    const rankLabel = document.querySelector("#rank-label");
    const gameFeedback = document.querySelector("#game-feedback");
    const archiveStatus = document.querySelector("#archive-status");
    const memoryFeed = document.querySelector("#memory-feed");
    const memoryEmpty = document.querySelector("#memory-empty");
    const breakButton = document.querySelector("#break-block");
    const soundToggle = document.querySelector("#sound-toggle");
    const photoDialog = document.querySelector("#photo-dialog");
    const photoDialogImage = document.querySelector("#photo-dialog-image");
    const photoDialogCaption = document.querySelector("#photo-dialog-caption");
    const photoDialogClose = document.querySelector("#photo-dialog-close");
    const skillTree = document.querySelector("#cv-skills");
    const movementButtons = document.querySelectorAll(".move-control");

    const memories = [
        {
            year: "2023",
            title: "First podium at Future Intelligence Students Olympiad (FISO)",
            description: "My first international mathematics milestone came in the Future Intelligence Students Olympiad (FISO) selection round.",
            details: ["Bronze medal · Future Intelligence Students Olympiad (FISO) Mathematics Selection Round"],
            images: [],
        },
        {
            year: "2024",
            title: "Future Intelligence Students Olympiad (FISO) Global Final in Dubai",
            description: "I earned silver at the Future Intelligence Students Olympiad (FISO) Mathematics Global Final in Dubai, UAE.",
            details: ["Silver medal · Global Final"],
            images: [
                { src: "assets/images/fiso 2024.jpeg", alt: "Nijat at the Future Intelligence Students Olympiad (FISO) Mathematics Global Final in 2024" },
            ],
        },
        {
            year: "2025",
            title: "RFO Informatics bronze",
            description: "A national informatics result that strengthened my interest in algorithms and problem solving.",
            details: ["Bronze medal · Republic Subject Olympiad (RFO), Informatics"],
            images: [
                { src: "assets/images/rfo 2025 1.jpeg", alt: "Nijat at the 2025 RFO Informatics event" },
                { src: "assets/images/rfo 2025 2.jpeg", alt: "A second memory from the 2025 RFO Informatics event", lowerFrame: true },
            ],
        },
        {
            year: "2025",
            title: "ICPC World Finals volunteer",
            description: "I helped with event organization and technical support at the ICPC World Finals in Baku.",
            details: ["Volunteer · ICPC World Finals · Baku"],
            images: [
                { src: "assets/images/icpc volunteering 1.jpeg", alt: "The ICPC World Finals venue and volunteer team in Baku" },
                { src: "assets/images/icpc volunteering 2.jpeg", alt: "Nijat with fellow ICPC World Finals volunteers" },
            ],
        },
        {
            year: "2026",
            title: "A bigger year in informatics",
            description: "I continued competing nationally and internationally, including a place in the APIO international round.",
            details: [
                "Bronze medal · RFO Informatics",
                "International round · Asia-Pacific Informatics Olympiad (APIO)",
                "Silver · ICPC Azerbaijan Qualification · ADA University team",
            ],
            images: [
                { src: "assets/images/rfo 2026 1.jpeg", alt: "Nijat at the 2026 RFO Informatics event", lowerFrame: true },
                { src: "assets/images/rfo 2026 2.jpeg", alt: "A second memory from the 2026 RFO Informatics event", lowerFrame: true },
            ],
        },
        {
            year: "June 2026",
            title: "Graduating from School No. 22",
            description: "I completed my secondary education at Firuz Bayramov School No. 22.",
            details: [
                "Graduated with a 5.0 / 5.0 academic record",
                "Completed grade 9 with 267 points and an honors certificate",
            ],
            images: [
                { src: "assets/images/graduation.jpeg", alt: "Nijat celebrating his 2026 graduation" },
            ],
        },
        {
            year: "September 2026",
            title: "Starting at ADA University",
            description: "I began a BSc in Computer Science at ADA University, admitted through olympiad achievements on a state-funded, competition-exempt place.",
            details: ["BSc · Computer Science"],
            images: [
                { src: "assets/images/getting in ada.jpeg", alt: "A group photo at ADA University" },
            ],
        },
        {
            year: "November 2026",
            title: "Leading an Hour of AI team",
            description: "I led a four-person student team, prepared learning materials, and coordinated with the school administration.",
            details: ["Team Leader · Hour of AI Education Program", "Earned the Hour of AI Educator Badge"],
            images: [
                { src: "assets/images/hour of ai.jpeg", alt: "Nijat and his team during the Hour of AI education program" },
            ],
        },
    ];

    const worldWidth = 15;
    const worldHeight = 8;
    const tileSize = 64;
    const memoryPositions = [
        { x: 3, y: 6 },
        { x: 3, y: 3 },
        { x: 6, y: 2 },
        { x: 9, y: 2 },
        { x: 12, y: 3 },
        { x: 12, y: 6 },
        { x: 8, y: 6 },
        { x: 5, y: 4 },
    ];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pageElements = [
        worldCanvas,
        gamePanel,
        memoryStage,
        memoryTitle,
        memoryInstruction,
        worldCounter,
        xpEarned,
        progressTrack,
        progressFill,
        rankLabel,
        gameFeedback,
        archiveStatus,
        memoryFeed,
        memoryEmpty,
        breakButton,
        soundToggle,
        photoDialog,
        photoDialogImage,
        photoDialogCaption,
        photoDialogClose,
        skillTree,
    ];

    if (!pageElements.every((element) => element instanceof HTMLElement)
        || !(worldCanvas instanceof HTMLCanvasElement)) {
        return;
    }

    const context = worldCanvas.getContext("2d");
    if (!context) {
        gameFeedback.textContent = "This browser could not start the memory world. Try a browser with canvas support.";
        breakButton.disabled = true;
        return;
    }

    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    let audioContext = null;
    let soundEnabled = true;
    let lastWalkSoundAt = 0;

    const updateSoundControl = () => {
        soundToggle.setAttribute("aria-pressed", String(soundEnabled));
        soundToggle.setAttribute("aria-label", soundEnabled ? "Mute game sound effects" : "Enable game sound effects");
        soundToggle.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
    };

    const playGameSound = (type) => {
        if (!soundEnabled) {
            return;
        }
        if (type === "walk") {
            const now = performance.now();
            if (now - lastWalkSoundAt < 120) {
                return;
            }
            lastWalkSoundAt = now;
        }
        if (typeof AudioContextConstructor !== "function") {
            soundEnabled = false;
            soundToggle.disabled = true;
            soundToggle.textContent = "Sound unavailable";
            soundToggle.setAttribute("aria-label", "Sound effects are unavailable in this browser");
            soundToggle.setAttribute("aria-pressed", "false");
            return;
        }

        try {
            if (!audioContext) {
                audioContext = new AudioContextConstructor();
            }
        } catch (error) {
            soundEnabled = false;
            updateSoundControl();
            soundToggle.disabled = true;
            gameFeedback.textContent = "The browser could not start sound effects. The game is still playable.";
            return;
        }

        const play = () => {
            if (!soundEnabled || audioContext.state !== "running") {
                return;
            }

            const now = audioContext.currentTime;
            const playTone = (startFrequency, endFrequency, duration, waveform, volume, delay = 0) => {
                const startAt = now + delay;
                const oscillator = audioContext.createOscillator();
                const envelope = audioContext.createGain();
                oscillator.type = waveform;
                oscillator.frequency.setValueAtTime(startFrequency, startAt);
                oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startAt + duration);
                envelope.gain.setValueAtTime(0.0001, startAt);
                envelope.gain.exponentialRampToValueAtTime(volume, startAt + 0.01);
                envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
                oscillator.connect(envelope);
                envelope.connect(audioContext.destination);
                oscillator.start(startAt);
                oscillator.stop(startAt + duration);
            };

            const playNoise = (duration, volume, cutoffFrequency) => {
                const sampleCount = Math.max(1, Math.floor(audioContext.sampleRate * duration));
                const buffer = audioContext.createBuffer(1, sampleCount, audioContext.sampleRate);
                const samples = buffer.getChannelData(0);
                for (let index = 0; index < sampleCount; index += 1) {
                    samples[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount);
                }

                const source = audioContext.createBufferSource();
                const filter = audioContext.createBiquadFilter();
                const envelope = audioContext.createGain();
                filter.type = "lowpass";
                filter.frequency.setValueAtTime(cutoffFrequency, now);
                envelope.gain.setValueAtTime(volume, now);
                envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
                source.buffer = buffer;
                source.connect(filter);
                filter.connect(envelope);
                envelope.connect(audioContext.destination);
                source.start(now);
                source.stop(now + duration);
            };

            if (type === "walk") {
                playTone(125, 72, 0.075, "triangle", 0.022);
                playNoise(0.035, 0.012, 420);
            } else {
                playTone(190, 58, 0.16, "triangle", 0.045);
                playTone(560, 850, 0.2, "sine", 0.025, 0.055);
                playNoise(0.1, 0.035, 1200);
            }
        };

        if (audioContext.state === "running") {
            play();
            return;
        }

        audioContext.resume().then(play).catch(() => {
            soundEnabled = false;
            updateSoundControl();
            gameFeedback.textContent = "Sound could not start. Continue playing with sound effects turned off.";
        });
    };

    if (typeof AudioContextConstructor !== "function") {
        soundEnabled = false;
        soundToggle.disabled = true;
        soundToggle.textContent = "Sound unavailable";
        soundToggle.setAttribute("aria-label", "Sound effects are unavailable in this browser");
        soundToggle.setAttribute("aria-pressed", "false");
    } else {
        updateSoundControl();
    }

    soundToggle.addEventListener("click", () => {
        if (soundToggle.disabled) {
            return;
        }
        soundEnabled = !soundEnabled;
        updateSoundControl();
    });

    photoDialogClose.addEventListener("click", () => photoDialog.close());
    photoDialog.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            photoDialog.close();
        }
    });
    photoDialog.addEventListener("click", (event) => {
        if (event.target === photoDialog) {
            photoDialog.close();
        }
    });
    photoDialog.addEventListener("close", () => {
        photoDialogImage.removeAttribute("src");
        photoDialogImage.alt = "";
        photoDialogCaption.textContent = "";
    });

    const player = { x: 1, y: 6, facing: "right" };
    const trail = new Set();
    const route = [{ x: 1, y: 6 }, ...memoryPositions];
    let completedMemories = 0;

    for (let index = 0; index < route.length - 1; index += 1) {
        const from = route[index];
        const to = route[index + 1];
        let x = from.x;
        let y = from.y;
        trail.add(`${x},${y}`);

        while (x !== to.x) {
            x += Math.sign(to.x - x);
            trail.add(`${x},${y}`);
        }
        while (y !== to.y) {
            y += Math.sign(to.y - y);
            trail.add(`${x},${y}`);
        }
    }

    const drawWorld = () => {
        context.clearRect(0, 0, worldCanvas.width, worldCanvas.height);

        for (let y = 0; y < worldHeight; y += 1) {
            for (let x = 0; x < worldWidth; x += 1) {
                const left = x * tileSize;
                const top = y * tileSize;
                const isTrail = trail.has(`${x},${y}`);
                const variation = (x * 19 + y * 31) % 4;

                context.fillStyle = isTrail
                    ? ["#856c49", "#8d744f", "#806744", "#927851"][variation]
                    : ["#34734b", "#397a4e", "#36764a", "#3b7c50"][variation];
                context.fillRect(left, top, tileSize, tileSize);

                context.fillStyle = isTrail ? "rgb(223 190 128 / 13%)" : "rgb(181 239 166 / 10%)";
                context.fillRect(left + 8 + variation * 5, top + 13, 4, 4);
                context.fillRect(left + 36, top + 39 - variation * 3, 3, 3);
                context.strokeStyle = "rgb(10 27 23 / 18%)";
                context.strokeRect(left, top, tileSize, tileSize);

                if (!isTrail && (x * 17 + y * 23) % 13 === 0) {
                    context.fillStyle = "#245b3e";
                    context.fillRect(left + 18, top + 30, 25, 16);
                    context.fillRect(left + 22, top + 22, 17, 8);
                    context.fillStyle = "#5e9d5a";
                    context.fillRect(left + 21, top + 27, 8, 7);
                    context.fillRect(left + 35, top + 34, 6, 6);
                }
            }
        }

        if (completedMemories < memoryPositions.length) {
            const block = memoryPositions[completedMemories];
            const centerX = block.x * tileSize + tileSize / 2;
            const centerY = block.y * tileSize + tileSize / 2;

            context.save();
            context.shadowColor = "#d7f477";
            context.shadowBlur = 14;
            context.fillStyle = "#a7efc5";
            context.fillRect(centerX - 20, centerY - 24, 40, 40);
            context.restore();

            context.fillStyle = "#65b58d";
            context.fillRect(centerX + 12, centerY - 24, 8, 40);
            context.fillStyle = "#477f68";
            context.fillRect(centerX - 20, centerY + 9, 40, 7);
            context.fillStyle = "#e9ffd3";
            context.fillRect(centerX - 12, centerY - 16, 8, 8);
            context.fillRect(centerX + 4, centerY - 1, 8, 8);
            context.fillStyle = "#315c4d";
            context.font = "700 12px monospace";
            context.textAlign = "center";
            context.fillText(String(completedMemories + 1).padStart(2, "0"), centerX, centerY + 3);
        }

        drawPlayer();

        context.fillStyle = "rgb(8 20 20 / 78%)";
        context.fillRect(0, worldCanvas.height - 34, worldCanvas.width, 34);
        context.fillStyle = "#d7f477";
        context.font = "500 13px monospace";
        context.textAlign = "left";
        context.fillText(
            completedMemories === memories.length
                ? "MEMORY TRAIL COMPLETE"
                : `MEMORY BLOCK ${String(completedMemories + 1).padStart(2, "0")} IS GLOWING`,
            18,
            worldCanvas.height - 12,
        );
    };

    const drawPlayer = () => {
        const centerX = player.x * tileSize + tileSize / 2;
        const centerY = player.y * tileSize + tileSize / 2;

        context.fillStyle = "rgb(8 22 17 / 40%)";
        context.beginPath();
        context.ellipse(centerX, centerY + 16, 17, 7, 0, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = "#27374a";
        context.fillRect(centerX - 11, centerY + 5, 9, 14);
        context.fillRect(centerX + 2, centerY + 5, 9, 14);
        context.fillStyle = "#1c2838";
        context.fillRect(centerX - 12, centerY + 16, 10, 5);
        context.fillRect(centerX + 2, centerY + 16, 10, 5);
        context.fillStyle = "#398a72";
        context.fillRect(centerX - 13, centerY - 8, 26, 17);
        context.fillStyle = "#e2b18a";
        context.fillRect(centerX - 18, centerY - 7, 6, 15);
        context.fillRect(centerX + 12, centerY - 7, 6, 15);
        context.fillRect(centerX - 11, centerY - 25, 22, 19);
        context.fillStyle = "#392b2c";
        context.fillRect(centerX - 12, centerY - 28, 24, 8);
        context.fillRect(centerX - 11, centerY - 20, 4, 5);
        context.fillStyle = "#19242a";
        const eyeX = player.facing === "left" ? centerX - 7 : centerX + 4;
        context.fillRect(eyeX, centerY - 16, 3, 3);
    };

    const animateBlockBreak = (position) => {
        gamePanel.classList.remove("is-unlocking");
        void gamePanel.offsetWidth;
        gamePanel.classList.add("is-unlocking");

        if (reduceMotion) {
            drawWorld();
            return;
        }

        const originX = position.x * tileSize + tileSize / 2;
        const originY = position.y * tileSize + tileSize / 2;
        const particles = Array.from({ length: 14 }, () => ({
            x: originX,
            y: originY,
            vx: (Math.random() - 0.5) * 150,
            vy: (Math.random() - 0.85) * 140,
            size: 3 + Math.random() * 5,
        }));
        const startedAt = performance.now();

        const animate = (now) => {
            drawWorld();
            const progress = Math.min((now - startedAt) / 550, 1);
            context.save();
            context.globalAlpha = 1 - progress;
            context.fillStyle = "#d7f477";
            for (const particle of particles) {
                context.fillRect(
                    particle.x + particle.vx * progress,
                    particle.y + particle.vy * progress + 65 * progress * progress,
                    particle.size,
                    particle.size,
                );
            }
            context.restore();

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                drawWorld();
            }
        };

        requestAnimationFrame(animate);
    };

    const createMemoryCard = (memory, index) => {
        const card = document.createElement("article");
        card.className = "memory-card is-unlocked";

        const label = document.createElement("p");
        label.className = "memory-card-label";
        label.textContent = `MEMORY ${String(index + 1).padStart(2, "0")} · ${memory.year}`;

        const title = document.createElement("h3");
        title.textContent = memory.title;

        const description = document.createElement("p");
        description.className = "memory-card-description";
        description.textContent = memory.description;

        card.append(label, title, description);

        if (memory.details.length > 0) {
            const details = document.createElement("ul");
            details.className = "memory-details";
            for (const detail of memory.details) {
                const item = document.createElement("li");
                item.textContent = detail;
                details.append(item);
            }
            card.append(details);
        }

        if (memory.images.length > 0) {
            const gallery = document.createElement("div");
            gallery.className = `memory-gallery${memory.images.length > 1 ? " has-multiple" : ""}`;
            for (const imageData of memory.images) {
                const figure = document.createElement("figure");
                const image = document.createElement("img");
                const photoButton = document.createElement("button");
                const inspectLabel = document.createElement("span");
                photoButton.type = "button";
                photoButton.className = "memory-photo-button";
                photoButton.setAttribute("aria-label", `Inspect photo: ${imageData.alt}`);
                image.src = imageData.src;
                image.alt = imageData.alt;
                if (imageData.lowerFrame) {
                    image.classList.add("memory-photo-lower");
                }
                image.loading = "lazy";
                inspectLabel.className = "photo-inspect-label";
                inspectLabel.setAttribute("aria-hidden", "true");
                inspectLabel.textContent = "Inspect";
                photoButton.append(image, inspectLabel);
                photoButton.addEventListener("click", () => {
                    if (typeof photoDialog.showModal !== "function") {
                        gameFeedback.textContent = "Photo preview is not supported in this browser.";
                        return;
                    }
                    photoDialogImage.src = imageData.src;
                    photoDialogImage.alt = imageData.alt;
                    photoDialogCaption.textContent = imageData.alt;
                    photoDialog.showModal();
                    photoDialogClose.focus();
                });
                figure.append(photoButton);
                gallery.append(figure);
            }
            card.append(gallery);
        }

        memoryFeed.append(card);
        memoryFeed.scrollTop = memoryFeed.scrollHeight;
    };

    const setFeedbackForPlayerPosition = () => {
        if (completedMemories >= memories.length) {
            gameFeedback.textContent = "The memory trail is complete. Your full skill tree is now unlocked.";
            return;
        }

        const block = memoryPositions[completedMemories];
        const distance = Math.abs(player.x - block.x) + Math.abs(player.y - block.y);
        gameFeedback.textContent = distance <= 1
            ? "You found the glowing block. Press E or use Break memory block to reveal this memory."
            : "Explore the trail and move next to the glowing block.";
    };

    const movePlayer = (dx, dy) => {
        if (completedMemories >= memories.length) {
            return;
        }

        const previousX = player.x;
        const previousY = player.y;
        player.x = Math.max(0, Math.min(worldWidth - 1, player.x + dx));
        player.y = Math.max(0, Math.min(worldHeight - 1, player.y + dy));
        if (dx < 0) {
            player.facing = "left";
        } else if (dx > 0) {
            player.facing = "right";
        }

        if (player.x !== previousX || player.y !== previousY) {
            playGameSound("walk");
        }
        drawWorld();
        setFeedbackForPlayerPosition();
    };

    const breakMemoryBlock = () => {
        if (completedMemories >= memories.length) {
            return;
        }

        const block = memoryPositions[completedMemories];
        const distance = Math.abs(player.x - block.x) + Math.abs(player.y - block.y);
        if (distance > 1) {
            gameFeedback.textContent = "Move beside the glowing memory block before breaking it.";
            return;
        }

        const unlockedMemory = memories[completedMemories];
        const brokenBlockPosition = block;
        playGameSound("break");
        completedMemories += 1;
        const points = completedMemories * 10;

        if (memoryEmpty.isConnected) {
            memoryEmpty.remove();
        }
        createMemoryCard(unlockedMemory, completedMemories - 1);
        xpEarned.textContent = String(points);
        progressTrack.setAttribute("aria-valuenow", String(points));
        progressFill.style.width = `${(points / 80) * 100}%`;
        worldCounter.textContent = `${completedMemories} / ${memories.length} FOUND`;
        archiveStatus.textContent = `${completedMemories} of ${memories.length} memories unlocked`;
        breakButton.disabled = completedMemories === memories.length;

        if (completedMemories === memories.length) {
            memoryStage.textContent = "MEMORY TRAIL COMPLETE";
            memoryTitle.textContent = "Every memory uncovered";
            memoryInstruction.textContent = "Your skills and competitive profiles are now unlocked.";
            rankLabel.textContent = "Rank: Memory Keeper";
            skillTree.hidden = false;
            skillTree.classList.add("is-unlocked");
            gameFeedback.textContent = "The memory trail is complete. Your full skill tree is now unlocked.";
        } else {
            memoryStage.textContent = `MEMORY ${String(completedMemories + 1).padStart(2, "0")} / ${memories.length}`;
            memoryTitle.textContent = "Find the next glowing block";
            memoryInstruction.textContent = "Follow the trail to discover the next memory.";
            rankLabel.textContent = completedMemories >= 5
                ? "Rank: Memory Keeper"
                : completedMemories >= 2
                    ? "Rank: Trailblazer"
                    : "Rank: Memory Explorer";
            gameFeedback.textContent = `${unlockedMemory.title} unlocked · +10 XP. Follow the trail for the next memory.`;
        }

        animateBlockBreak(brokenBlockPosition);
    };

    worldCanvas.addEventListener("click", () => worldCanvas.focus());
    worldCanvas.addEventListener("keydown", (event) => {
        const key = event.key.toLowerCase();
        const moves = {
            arrowup: [0, -1],
            w: [0, -1],
            arrowdown: [0, 1],
            s: [0, 1],
            arrowleft: [-1, 0],
            a: [-1, 0],
            arrowright: [1, 0],
            d: [1, 0],
        };

        if (moves[key]) {
            event.preventDefault();
            movePlayer(...moves[key]);
        } else if (key === "e" || event.code === "Space") {
            event.preventDefault();
            breakMemoryBlock();
        }
    });

    for (const button of movementButtons) {
        button.addEventListener("click", () => {
            const [dx, dy] = button.dataset.move.split(",").map(Number);
            movePlayer(dx, dy);
        });
    }

    breakButton.addEventListener("click", breakMemoryBlock);
    drawWorld();
})();
