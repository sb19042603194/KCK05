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

const SUPABASE_URL =
"https://gdwvrwcmhdurwfmnvpbj.supabase.co";

const SUPABASE_KEY =
"sb_publishable_XS7nYwMv8-tw2usbzVBv3A_h4Xqw2ER";

const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );

const STARTGEBUEHR = 5.00;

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
let currentPaymentPlayer = null;

const ACCOUNT_PLAYERS = [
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

document.addEventListener("DOMContentLoaded", () => {

    document
        .getElementById("startButton")
        .addEventListener("click", startKegelabend);

    document
        .getElementById("finishButton")
        .addEventListener("click", finishKegelabend);

    document
        .getElementById(
            "resetHistoryButton"
        )
        .addEventListener(
            "click",
            resetHistory
        );


    document
        .getElementById("openHistoryButton")
        .addEventListener(
            "click",
            toggleHistoryBeforeStart
        );

loadHistoryTable().catch(
    console.error
);

document
    .querySelectorAll(".player-header")
    .forEach(header => {

        header.addEventListener(
            "click",
            () => {
                openPaymentDialog(
                    header.dataset.player
                );
            }
        );

    });

document
    .getElementById(
        "savePaymentButton"
    )
    .addEventListener(
        "click",
        savePayment
    );

document
    .getElementById(
        "cancelPaymentButton"
    )
    .addEventListener(
        "click",
        closePaymentDialog
    );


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
        .getElementById("historySection")
        .classList.add("hidden");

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

async function toggleHistoryBeforeStart() {

    const historySection =
        document.getElementById("historySection");

    const button =
        document.getElementById("openHistoryButton");

    const isHidden =
        historySection.classList.contains("hidden");

    if (isHidden) {

        historySection.classList.remove("hidden");

        button.textContent =
            "Strafenkonto schließen";

        button.setAttribute("aria-expanded", "true");

        try {

            await loadHistoryTable();

        } catch (error) {

            console.error(
                "Fehler beim Laden des Strafenkontos:",
                error
            );

            alert(
                "Das Strafenkonto konnte nicht geladen werden."
            );
        }

        historySection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } else {

        historySection.classList.add("hidden");

        button.textContent =
            "Strafenkonto öffnen";

        button.setAttribute("aria-expanded", "false");
    }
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

async function finishKegelabend() {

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

await saveEveningToHistory(
    average
);

    document
        .getElementById(
            "historySection"
        )
        .classList.remove(
            "hidden"
        );

    await loadHistoryTable();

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

async function saveEveningToHistory(
    average
) {

    const today =
        new Date()
            .toLocaleDateString(
                "de-DE"
            );

    const entry = {
        date: today,
        values: {}
    };

    ACCOUNT_PLAYERS.forEach(
        player => {

            if (
                activePlayers.includes(
                    player
                )
            ) {

                entry.values[player] =
                    -calculatePlayerSum(
                        player
                    );

            } else {

                entry.values[player] =
                    -average;

            }

        }
    );

    const { data: existing } =
        await supabaseClient
            .from("history")
            .select("id,date")
            .eq("date", today);

    if (
        existing &&
      existing.length > 0
    ) {
        return;
    }

    const { error } =
        await supabaseClient
            .from("history")
            .insert({
                date: today,
                values: entry.values
            });

    if (error) {

        console.error(
            "Fehler beim Speichern:",
            error
        );

    }

}

async function loadHistoryTable() {

    const {
        data: history,
        error: historyError
    } = await supabaseClient
        .from("history")
        .select("*")
        .order(
            "created_at",
            {
                ascending: true
            }
        );

    const {
        data: payments,
        error: paymentError
    } = await supabaseClient
        .from("payments")
        .select("*");

    if (historyError) {

        console.error(
            historyError
        );

        return;
    }

    if (paymentError) {

        console.error(
            paymentError
        );

        return;
    }

    const tbody =
        document.getElementById(
            "historyTableBody"
        );

    if (!tbody) {
        return;
    }

    tbody.innerHTML = "";

    const saldo = {};

    ACCOUNT_PLAYERS.forEach(
        player => {

            saldo[player] = 0;

        }
    );

    history.forEach(entry => {

        const row =
            document.createElement(
                "tr"
            );

        let html =
            `<td>${entry.date}</td>`;

        ACCOUNT_PLAYERS.forEach(
            player => {

                const value =
                    entry.values[player]
                    || 0;

                saldo[player] += value;

                html += `
                    <td>
                        ${euro(value)}
                    </td>
                `;

            }
        );

        row.innerHTML = html;

        tbody.appendChild(row);

    });

    payments.forEach(payment => {

        saldo[
            payment.player
        ] += Number(
            payment.amount
        );

    });

    ACCOUNT_PLAYERS.forEach(
        player => {

            const cell =
                document.getElementById(
                    "saldo-" + player
                );

            if (!cell) {
                return;
            }

            const value =
                saldo[player];

            cell.textContent =
                euro(value);

            cell.classList.remove(
                "balance-positive",
                "balance-negative",
                "balance-zero"
            );

            if (value < 0) {

                cell.classList.add(
                    "balance-negative"
                );

            } else if (value > 0) {

                cell.classList.add(
                    "balance-positive"
                );

            } else {

                cell.classList.add(
                    "balance-zero"
                );

            }

        }
    );

}

function openPaymentDialog(
    player
) {

    currentPaymentPlayer =
        player;

    document
        .getElementById(
            "paymentTitle"
        )
        .textContent =
        "Einzahlung " +
        player;

    document
        .getElementById(
            "paymentAmount"
        )
        .value = "";

    document
        .getElementById(
            "paymentModal"
        )
        .classList.remove(
            "hidden"
        );

}function closePaymentDialog() {

    document
        .getElementById(
            "paymentModal"
        )
        .classList.add(
            "hidden"
        );
    }

async function savePayment() {

    const amount =
        parseFloat(
            document
                .getElementById(
                    "paymentAmount"
                )
                .value
        );

    if (
        isNaN(amount)
    ) {
        return;
    }

    const { error } =
        await supabaseClient
            .from("payments")
            .insert({

                player:
                    currentPaymentPlayer,

                amount:
                    amount

            });

    if (error) {

        console.error(
            error
        );

        alert(
            "Einzahlung konnte nicht gespeichert werden."
        );

        return;
    }

    closePaymentDialog();

    await loadHistoryTable();

}
async function resetHistory() {

    const confirmReset =
        confirm(
            "Soll die komplette Historie inklusive aller Einzahlungen wirklich gelöscht werden?"
        );

    if (!confirmReset) {
        return;
    }

    const { error: historyError } =
        await supabaseClient
            .from("history")
            .delete()
            .neq("id", 0);

    const { error: paymentError } =
        await supabaseClient
            .from("payments")
            .delete()
            .neq("id", 0);

    if (
        historyError ||
        paymentError
    ) {

        console.error(
            historyError,
            paymentError
        );

        alert(
            "Fehler beim Löschen."
        );

        return;
    }

    const tbody =
        document.getElementById(
            "historyTableBody"
        );

    if (tbody) {
        tbody.innerHTML = "";
    }

    ACCOUNT_PLAYERS.forEach(
        player => {

            const cell =
                document.getElementById(
                    "saldo-" + player
                );

            if (!cell) {
                return;
            }

            cell.textContent =
                "0,00 €";

            cell.classList.remove(
                "balance-positive",
                "balance-negative"
            );

            cell.classList.add(
                "balance-zero"
            );

        }
    );

    alert(
        "Historie wurde gelöscht."
    );

}