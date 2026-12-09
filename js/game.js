"use strict";

(() => {
const terminalForm = document.querySelector("#terminal-form");
const terminalInput = document.querySelector("#terminal-input");
const terminalLog = document.querySelector("#terminal-log");
const terminalWindow = document.querySelector(".terminal-window");
const challengeNumber = document.querySelector("#challenge-number");
const challengeTitle = document.querySelector("#challenge-title");
const challengeInstruction = document.querySelector("#challenge-instruction");
const challengeCommand = document.querySelector("#challenge-command");
const xpEarned = document.querySelector("#xp-earned");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const rankLabel = document.querySelector("#rank-label");
const gameFeedback = document.querySelector("#game-feedback");
const archiveStatus = document.querySelector("#archive-status");

const challenges = [
    {
        command: "init",
        title: "Boot the archive",
        instruction: "Initialize the profile archive to reveal the education record.",
        fragmentId: "cv-education",
        success: "Archive initialized. Education fragment unlocked.",
    },
    {
        command: "scan awards",
        title: "Index the achievements",
        instruction: "Scan the archive for olympiad results and recognition.",
        fragmentId: "cv-awards",
        success: "Achievement index complete. Awards fragment unlocked.",
    },
    {
        command: "scan experience",
        title: "Load the work profile",
        instruction: "Load the final record to reveal experience and technical skills.",
        fragmentId: "cv-experience",
        success: "Profile restored. Experience and skills fragment unlocked.",
    },
];

const gameElements = [
    terminalForm,
    terminalInput,
    terminalLog,
    terminalWindow,
    challengeNumber,
    challengeTitle,
    challengeInstruction,
    challengeCommand,
    xpEarned,
    progressTrack,
    progressFill,
    rankLabel,
    gameFeedback,
    archiveStatus,
];

if (gameElements.every((element) => element instanceof HTMLElement)) {
    let completedChallenges = 0;

    const appendTerminalEntry = (command, response, tone = "normal") => {
        const entry = document.createElement("div");
        entry.className = `terminal-entry terminal-entry-${tone}`;

        const commandLine = document.createElement("code");
        commandLine.textContent = `$ ${command}`;

        const outputLine = document.createElement("p");
        outputLine.textContent = response;

        entry.append(commandLine, outputLine);
        terminalLog.append(entry);
        terminalLog.scrollTop = terminalLog.scrollHeight;
    };

    const replayTerminalSuccessAnimation = () => {
        terminalWindow.classList.remove("is-success");
        // Force layout so the animation can restart after each success.
        void terminalWindow.offsetWidth;
        terminalWindow.classList.add("is-success");
    };

    const updateChallenge = () => {
        const challenge = challenges[completedChallenges];
        if (!challenge) {
            challengeNumber.textContent = "ARCHIVE COMPLETE";
            challengeTitle.textContent = "All fragments restored";
            challengeInstruction.textContent = "You have unlocked every CV fragment in this run.";
            challengeCommand.textContent = "complete";
            return;
        }

        challengeNumber.textContent = `CHALLENGE ${String(completedChallenges + 1).padStart(2, "0")} / 03`;
        challengeTitle.textContent = challenge.title;
        challengeInstruction.textContent = challenge.instruction;
        challengeCommand.textContent = challenge.command;
    };

    terminalForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const command = terminalInput.value.trim();
        if (!command) {
            return;
        }
        terminalInput.value = "";

        const normalizedCommand = command.toLowerCase().replace(/\s+/g, " ");
        if (normalizedCommand === "help") {
            appendTerminalEntry(
                command,
                "Available commands: init, scan awards, scan experience. Complete them in order to unlock CV fragments.",
                "info",
            );
            return;
        }

        const challenge = challenges[completedChallenges];
        if (!challenge) {
            appendTerminalEntry(command, "Archive complete. No more XP is available this run.", "info");
            return;
        }

        if (normalizedCommand !== challenge.command) {
            appendTerminalEntry(
                command,
                `That command does not match the active challenge. Try "${challenge.command}" or type "help". No XP awarded.`,
                "error",
            );
            return;
        }

        const fragment = document.getElementById(challenge.fragmentId);
        if (!(fragment instanceof HTMLElement)) {
            appendTerminalEntry(command, "The CV fragment could not be loaded.", "error");
            gameFeedback.textContent = "A CV fragment is unavailable. Please reload and try again.";
            return;
        }

        completedChallenges += 1;
        fragment.hidden = false;
        fragment.classList.add("is-unlocked");

        const points = completedChallenges * 10;
        xpEarned.textContent = String(points);
        progressTrack.setAttribute("aria-valuenow", String(points));
        progressFill.style.width = `${(points / 30) * 100}%`;
        archiveStatus.textContent = `${completedChallenges} of 3 fragments unlocked`;

        if (completedChallenges === 3) {
            rankLabel.textContent = "Rank: Archive Architect";
            gameFeedback.textContent = "All CV fragments are unlocked. Thanks for exploring.";
        } else if (completedChallenges === 2) {
            rankLabel.textContent = "Rank: Profile Decoder";
            gameFeedback.textContent = "Two fragments unlocked. One final challenge remains.";
        } else {
            rankLabel.textContent = "Rank: Archive Explorer";
            gameFeedback.textContent = "First fragment unlocked. Continue to discover more.";
        }

        appendTerminalEntry(command, `+10 XP. ${challenge.success}`, "success");
        replayTerminalSuccessAnimation();
        updateChallenge();
    });

    updateChallenge();
}
})();
