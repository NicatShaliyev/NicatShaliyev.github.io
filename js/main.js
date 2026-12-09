"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector(".primary-navigation");

if (menuToggle && primaryNavigation) {
    const setMenuOpen = (isOpen) => {
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu",
        );
        primaryNavigation.classList.toggle("is-open", isOpen);
    };

    menuToggle.addEventListener("click", () => {
        setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    primaryNavigation.addEventListener("click", (event) => {
        if (event.target instanceof Element && event.target.closest("a")) {
            setMenuOpen(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
            setMenuOpen(false);
            menuToggle.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.matchMedia("(min-width: 48rem)").matches) {
            setMenuOpen(false);
        }
    });
}

const questCards = document.querySelectorAll("[data-mission]");
const xpValue = document.querySelector("#xp-value");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const rankLabel = document.querySelector("#rank-label");
const gameFeedback = document.querySelector("#game-feedback");
const completedMissions = new Set();

if (
    questCards.length > 0 &&
    xpValue instanceof HTMLElement &&
    progressTrack instanceof HTMLElement &&
    progressFill instanceof HTMLElement &&
    rankLabel instanceof HTMLElement &&
    gameFeedback instanceof HTMLElement
) {
    questCards.forEach((card) => {
        const logButton = card.querySelector("[data-log-mission]");
        const status = card.querySelector("[data-status]");

        if (!(logButton instanceof HTMLButtonElement) || !(status instanceof HTMLElement)) {
            return;
        }

        logButton.addEventListener("click", () => {
            const missionId = card.dataset.mission;
            if (!missionId || completedMissions.has(missionId)) {
                return;
            }

            completedMissions.add(missionId);
            card.classList.add("is-complete");
            status.textContent = "LOGGED";
            logButton.disabled = true;
            logButton.innerHTML = "Note logged <span>✓</span>";

            const completedCount = completedMissions.size;
            xpValue.innerHTML = `${completedCount} <small>/ ${questCards.length}</small>`;
            progressTrack.setAttribute("aria-valuenow", String(completedCount));
            progressFill.style.width = `${(completedCount / questCards.length) * 100}%`;

            if (completedCount === questCards.length) {
                rankLabel.textContent = "Rank: Field Researcher";
                gameFeedback.textContent = "Field log complete. Thanks for exploring my route.";
            } else if (completedCount === 2) {
                rankLabel.textContent = "Rank: Trail Mapper";
                gameFeedback.textContent = "Nice progress—one more note to complete the field log.";
            } else {
                rankLabel.textContent = "Rank: Curious Explorer";
                gameFeedback.textContent = "Field note logged. Keep exploring to unlock the next rank.";
            }
        });
    });
}
