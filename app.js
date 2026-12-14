const PLAYERS = [
    "Wilm",
    "Stefan",
    "Mario",
    "Maik",
    "Claudius",
    "Michael",
    "Oliver",
    "Christian",
    "Markus",
    "Tim",
    "Tobias",
    "Bernd"
];

const PENALTIES = {
    gosse: 0.70,
    ratte: 3.00,
    verlorenesSpiel: 3.00,

    alle9: 3.00,
    kranz: 5.00,
    kugelEinholen: 10.00,
    kugelBringen: 3.00,
    glocke: 5.00,
    arrogant: 5.00,
    verloreneFuchsjagd: 6.00
};

let activePlayers = [];
let absentPlayers = [];
let penaltyData = {};
let eveningFinished = false;

document.addEventListener("DOMContentLoaded", () => {

    document
        .getElementById("startButton")
        .addEventListener("click", startKegelabend);

    document
        .getElementById("finishButton")
        .addEventListener("click", finishKegelabend);

});

function startKegelabend() {

    activePlayers = [];
    absentPlayers = [];

    document
        .querySelectorAll(".attendance-list input[type='checkbox']")
        .forEach(cb => {

            if (cb.checked) {
                activePlayers.push(cb.dataset.player);
            } else {
                absentPlayers.push(cb.dataset.player);
            }

        });

    const guestEnabled =
        document.getElementById("guestEnabled").checked;

    const guestName =
        document.getElementById("guestName").value.trim();

    if (guestEnabled && guestName === "") {

        alert(
            "Bitte den Namen des Gastes eingeben."
        );

        return;
    }

    if (guestEnabled) {
        activePlayers.push(guestName);
    }

    if (activePlayers.length < 3) {

        alert(
            "Es müssen mindestens 3 Teilnehmer vorhanden sein."
        );

        return;
    }

    initializePenaltyData();

    document
        .getElementById("setupSection")
        .classList.add("hidden");

    document
        .getElementById("tableSection")
        .classList.remove("hidden");

    document
        .getElementById("penaltySection")
        .classList.remove("hidden");

    document
        .getElementById("summarySection")
        .classList.remove("hidden");

    buildVirtualTable();
    buildPenaltyTable();

    updateAllTotals();
}

function initializePenaltyData() {

    penaltyData = {};

    activePlayers.forEach(player => {

        penaltyData[player] = {
            gosse: 0,
            ratte: 0,
            verlorenesSpiel: 0,

            alle9: 0,
            kranz: 0,
            kugelEinholen: 0,
            kugelBringen: 0,
            glocke: 0,
            arrogant: 0,
            verloreneFuchsjagd: 0
};

    });

}

function buildVirtualTable() {

    const table =
        document.getElementById("virtualTable");

    table.innerHTML = "";

    const pairs = [
        ["Wilm", "Stefan"],
        ["Mario", "Maik"],
        ["Claudius", "Michael"],
        ["Oliver", "Christian"],
        ["Markus", "Tim"],
        ["Tobias", "Bernd"]
    ];

    pairs.forEach(pair => {

        const row =
            document.createElement("div");

        row.className = "seat-row";

        pair.forEach(player => {

            const seat =
                document.createElement("div");

            if (activePlayers.includes(player)) {

                seat.className = "seat";
                seat.textContent = player;

                seat.addEventListener(
                    "click",
                    () => scrollToPlayer(player)
                );

            } else {

                seat.className = "seat empty";
                seat.textContent = "Leer";
            }

            row.appendChild(seat);

        });

        table.appendChild(row);

    });

    const guest =
        activePlayers.find(
            player => !PLAYERS.includes(player)
        );

    if (guest) {

        const guestRow =
            document.createElement("div");

        guestRow.className = "guest-row";

        const guestSeat =
            document.createElement("div");

        guestSeat.className = "seat";
        guestSeat.textContent = guest;

        guestSeat.addEventListener(
            "click",
            () => scrollToPlayer(guest)
        );

        guestRow.appendChild(guestSeat);

        table.appendChild(guestRow);
    }

}

function scrollToPlayer(player) {

    const target =
        document.getElementById(
            "row-" + sanitize(player)
        );

    if (!target) return;

    target.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    target.classList.add("highlight");

    setTimeout(() => {
        target.classList.remove("highlight");
    }, 1500);
}

function counterControl(player, type) {

    return `
        <div class="counter">

            <button
                class="minus"
                data-player="${player}"
                data-type="${type}">
                -
            </button>

            <span
                id="${type}-${sanitize(player)}">
                0
            </span>

            <button
                class="plus"
                data-player="${player}"
                data-type="${type}">
                +
            </button>

        </div>
    `;
}

function attachMiscButtons() {

    document
        .querySelectorAll(".misc-button")
        .forEach(btn => {

            btn.addEventListener(
                "click",
                () => {

                    const player =
                        btn.dataset.player;

                    const row =
                        document.getElementById(
                            "misc-" +
                            sanitize(player)
                        );

                    row.classList.toggle(
                        "hidden"
                    );

                    btn.textContent =
                        row.classList.contains(
                            "hidden"
                        )
                        ? "Sonstiges ▼"
                        : "Sonstiges ▲";

                }
            );

        });

}

function buildPenaltyTable() {

    const tbody =
        document.getElementById(
            "penaltyTableBody"
        );

    tbody.innerHTML = "";

    activePlayers.forEach(player => {

        const playerRow =
            document.createElement("tr");

        playerRow.id =
            "row-" + sanitize(player);

        playerRow.innerHTML = `

            <td class="player-name">
                ${player}
            </td>

            ${counterCell(player, "gosse")}

            ${counterCell(player, "ratte")}

            ${counterCell(player, "verlorenesSpiel")}

            <td>

                <button
                    class="misc-button"
                    data-player="${player}">
                    Sonstiges ▼
                </button>

            </td>

            <td
                class="sum-cell"
                id="sum-${sanitize(player)}">
                0,00 €
            </td>

        `;

        tbody.appendChild(playerRow);

        const miscRow =
            document.createElement("tr");

        miscRow.id =
            "misc-" + sanitize(player);

        miscRow.className =
            "misc-row hidden";

        miscRow.innerHTML = `
            <td colspan="7">

                <div class="misc-content">

                    <div class="misc-item">
                        <div class="misc-title">
                            Alle 9 (3 €)
                        </div>
                        ${counterControl(player,"alle9")}
                    </div>

                    <div class="misc-item">
                        <div class="misc-title">
                            Kranz (5 €)
                        </div>
                        ${counterControl(player,"kranz")}
                    </div>

                    <div class="misc-item">
                        <div class="misc-title">
                            Kugel einholen (10 €)
                        </div>
                        ${counterControl(player,"kugelEinholen")}
                    </div>

                    <div class="misc-item">
                        <div class="misc-title">
                            Kugel bringen (3 €)
                        </div>
                        ${counterControl(player,"kugelBringen")}
                    </div>

                    <div class="misc-item">
                        <div class="misc-title">
                            Glocke (5 €)
                        </div>
                        ${counterControl(player,"glocke")}
                    </div>

                    <div class="misc-item">
                        <div class="misc-title">
                            Arrogantes Kegeln (5 €)
                        </div>
                        ${counterControl(player,"arrogant")}
                    </div>

                    <div class="misc-item">
                        <div class="misc-title">
                            Verlorene Fuchsjagd (6 €)
                        </div>
                        ${counterControl(player,"verloreneFuchsjagd")}
                    </div>

                </div>

            </td>
        `;

        tbody.appendChild(miscRow);

    });

    attachButtonEvents();
    attachMiscButtons();
}

function counterCell(player, type) {

    return `
        <td>
            <div class="counter">

                <button
                    class="minus"
                    data-player="${player}"
                    data-type="${type}">
                    -
                </button>

                <span
                    id="${type}-${sanitize(player)}">
                    0
                </span>

                <button
                    class="plus"
                    data-player="${player}"
                    data-type="${type}">
                    +
                </button>

            </div>
        </td>
    `;
}

function attachButtonEvents() {

    document
        .querySelectorAll(".plus")
        .forEach(btn => {

            btn.addEventListener("click", () => {

                if (eveningFinished) return;

                const player =
                    btn.dataset.player;

                const type =
                    btn.dataset.type;

                penaltyData[player][type]++;

                updateDisplay(player, type);

            });

        });

    document
        .querySelectorAll(".minus")
        .forEach(btn => {

            btn.addEventListener("click", () => {

                if (eveningFinished) return;

                const player =
                    btn.dataset.player;

                const type =
                    btn.dataset.type;

                if (
                    penaltyData[player][type] > 0
                ) {
                    penaltyData[player][type]--;
                }

                updateDisplay(player, type);

            });

        });

}

function updateDisplay(player, type) {

    const element =
        document.getElementById(
            `${type}-${sanitize(player)}`
        );

    if (element) {

        element.textContent =
            penaltyData[player][type];

    }

    updateAllTotals();
}

function calculatePlayerSum(player) {

    const data =
        penaltyData[player];
    
        const STARTGEBUEHR = 5.00;

    let sum = STARTGEBUEHR +
        data.gosse *
        PENALTIES.gosse +

        data.ratte *
        PENALTIES.ratte +

        data.verlorenesSpiel *
        PENALTIES.verlorenesSpiel +

        data.kugelEinholen *
        PENALTIES.kugelEinholen +

        data.kugelBringen *
        PENALTIES.kugelBringen +

        data.glocke *
        PENALTIES.glocke +

        data.arrogant *
        PENALTIES.arrogant +

        data.verloreneFuchsjagd *
        PENALTIES.verloreneFuchsjagd;

    activePlayers.forEach(other => {

        if (other === player) {
            return;
        }

        sum +=
            penaltyData[other].alle9 *
            PENALTIES.alle9;

        sum +=
            penaltyData[other].kranz *
            PENALTIES.kranz;

    });

    return sum;
}
function updateAllTotals() {

    let grandTotal = 0;

    activePlayers.forEach(player => {

        const sum =
            calculatePlayerSum(player);

        grandTotal += sum;

        document.getElementById(
            "sum-" + sanitize(player)
        ).textContent = euro(sum);

    });

    document.getElementById(
        "grandTotal"
    ).textContent =
        euro(grandTotal);
}

function finishKegelabend() {

    if (eveningFinished) {
        return;
    }

    eveningFinished = true;

    document
        .getElementById("averageHeader")
        .classList.remove("hidden");

    const grandTotal =
        activePlayers.reduce(
            (total, player) =>
                total + calculatePlayerSum(player),
            0
        );

    const average =
        activePlayers.length > 0
            ? grandTotal / activePlayers.length
            : 0;

    const absenceTotal =
        average * absentPlayers.length;

    const finalTotal =
        grandTotal + absenceTotal;

    const tbody =
        document.getElementById(
            "penaltyTableBody"
        );

    absentPlayers.forEach(player => {

        const row =
            document.createElement("tr");

        row.className =
            "absent-player-row";

        row.innerHTML = `
            <td>${player}</td>
            <td>-</td>
            <td>-</td>
            <td>-</td>
            <td>-</td>
            <td>-</td>
            <td>${euro(average)}</td>
        `;

        tbody.appendChild(row);

    });

    document
        .getElementById("finalTotal")
        .textContent =
        euro(finalTotal);

    document
        .getElementById("finalTotalContainer")
        .classList.remove("hidden");

    document
        .getElementById("finishButton")
        .disabled = true;
}

function euro(value) {

    return value.toLocaleString(
        "de-DE",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    ) + " €";
}

function sanitize(name) {

    return name
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
}