let matchdata = JSON.parse(sessionStorage.getItem("matchdata")) ||
{
    teams: ["", ""],  //names
    tossWinner: 0,  // 0 is for team1 and 1 is team2
    tossDecision: "", //for initializing inning
    tfielding: 0, //index of the team fielding currently
    tbatting: 1, //index of the team batting currently
    overs: 2, //Number of overs : default is 2
    balls: [0, 0], //Balls played by both teams {like 0: number of balls played by team 0 and bowled by team1}
    wickets: [0, 0], //total wickets of both the teams
    runs: [0, 0], //total runs scored 
    striker: 0, //Index of the striker because I am not changing the display based on the striker, rather an asterik is displayed beside the striker
    currentBatters: ["", ""], //Current batter names
    currentBowler: "", //Current Bowler name
    prevBowler: "", //Previous bowler name if there was one and if the previous bowler was of the same team
    bowlingStat: [{}, {}], //Bowling statistics for both the teams
    battingStat: [{}, {}], //Batting statistics for both the teams
    commentary: [], //Storing the commentary
    winner: 0, //Winner of the match - updated when the match ends
    inning: 1, //Number of inning going on
    currentOverRuns: 0, //Storing the number of runs scored in the current over in order to decide whether the over is maiden or not
    matchEnd: -1, // -1 : Team details haven't been entered, 0: match is in progress, 1: Match has ended
    players: [[], []], //Names of all the team members 
    battingOrderInn2: [], //Batting order for the team batting in the second inning
    extras: [0, 0] //number of extra runs given by a team
}

function save() {
    sessionStorage.setItem("matchdata", JSON.stringify(matchdata));
}
function initBatter(s) {
    let batters = matchdata.battingStat[matchdata.tbatting];
    if (s in batters) {
        return batters[s];
    }
    return { runs: 0, balls: 0, fours: 0, sixes: 0, sr: 0.0, out: 0 };
}
function initBowler(s) {
    let bowlers = matchdata.bowlingStat[matchdata.tfielding];
    if (s in bowlers) {
        return bowlers[s];
    }
    return { overs: 0.0, maidens: 0, runs: 0, wickets: 0, er: 0.0 };

}
function flashBig(s) {
    document.getElementById(s).style.display = "flex";
    setTimeout(() => {
        document.getElementById(s).style.display = "none";
    }, 1000);
}
function commentaryUpdate(msg) {
    overs = Math.trunc(matchdata.balls[matchdata.tbatting] / 6) + "." + (matchdata.balls[matchdata.tbatting] % 6);
    matchdata.commentary.push(overs + "&emsp;" + matchdata.currentBowler + "&emsp;to&emsp;" + matchdata.currentBatters[matchdata.striker] + ",&emsp;" + msg);
}

//setup.html

function setupSubmit() {
    if ((document.getElementById("T1").value == "") || (document.getElementById("T2").value == "")) {
        window.alert('Enter names!!');
    }
    else {
        let teamname1 = document.getElementById("T1").value;
        let teamname2 = document.getElementById("T2").value;
        matchdata.teams[0] = teamname1;
        matchdata.teams[1] = teamname2;
        matchdata.overs = document.getElementById("overs").value;
        window.open("live.html", "_self");
        matchdata.tossWinner = parseInt(document.getElementById("TossW").value);
        matchdata.tossDecision = document.getElementById("TossD").value;

        if ((matchdata.tossWinner == 0 && matchdata.tossDecision == "bat") || (matchdata.tossWinner == 1 && matchdata.tossDecision == "ball")) {
            matchdata.tfielding = 1; matchdata.tbatting = 0;
        }
        matchdata.matchEnd = 0;
        save();
        // else if(document.getElementById("TossW").value=="team2" && document.getElementById("TossD").value=="ball"){
        //     sessionStorage.setItem("team1", teamname1);
        //     sessionStorage.setItem("team2", teamname2);
        // }
        // else{
        //     sessionStorage.setItem("team1", teamname2);
        //     sessionStorage.setItem("team2", teamname1);
        // }
        // sessionStorage.setItem("TossDecision", document.getElementById("TossD").value);
    }
}

//live.html

function disableButtons() {
    const allButtons = document.querySelectorAll('button');
    allButtons.forEach(button => {
        button.disabled = true;
    });

    setTimeout(() => {
        allButtons.forEach(button => {
            button.disabled = false;
        });
    }, 500);
}

function selectedCommentary(s, id) {
    let name = (document.getElementById(id).innerText).replace("*", "");
    if (s == 0) {
        document.getElementById("commentary").innerHTML = `Inning ` + matchdata.inning + `:<br>`;
        for (i = matchdata.commentary.length - 1; i >= 0; i--) {
            if (matchdata.commentary[i].indexOf("Inning") != -1 || ((matchdata.commentary[i].indexOf("&emsp;") + 6) == matchdata.commentary[i].indexOf(name, matchdata.commentary[i].indexOf("&emsp;")))) {
                document.getElementById("commentary").innerHTML += matchdata.commentary[i] + `<br>`;
            }
        }
    }
    else {
        document.getElementById("commentary").innerHTML = `Inning ` + matchdata.inning + `:<br>`;
        for (i = matchdata.commentary.length - 1; i >= 0; i--) {
            if (matchdata.commentary[i].indexOf("Inning") != -1 || (matchdata.commentary[i].indexOf("to")) < matchdata.commentary[i].indexOf(name + ",") && (matchdata.commentary[i].indexOf(",")) > matchdata.commentary[i].indexOf(name + ",")) {
                document.getElementById("commentary").innerHTML += matchdata.commentary[i] + `<br>`;
            }
        }
    }
}

function display() {
    document.getElementById("INN").innerText = "Inning : " + matchdata.inning;
    document.getElementById("team1").innerText = matchdata.teams[matchdata.tbatting];
    document.getElementById("stat1").innerText = " " + matchdata.runs[matchdata.tbatting] + "/" + matchdata.wickets[matchdata.tbatting] + " (" + Math.trunc(matchdata.balls[matchdata.tbatting] / 6) + "." + (matchdata.balls[matchdata.tbatting] % 6) + ")";
    document.getElementById("team2").innerText = matchdata.teams[matchdata.tfielding];
    if (matchdata.inning == 2) {
        document.getElementById("stat2").innerText = " " + matchdata.runs[matchdata.tfielding] + "/" + matchdata.wickets[matchdata.tfielding] + " (" + Math.trunc(matchdata.balls[matchdata.tfielding] / 6) + "." + matchdata.balls[matchdata.tfielding] % 6 + ")";
        if (matchdata.balls[matchdata.tbatting] != 0) {
            document.getElementById("runRate").innerText = "CRR: " + Math.round(600 * matchdata.runs[matchdata.tbatting] / matchdata.balls[matchdata.tbatting]) / 100 + "\tRRR: " + Math.round(600 * (matchdata.runs[matchdata.tfielding] - matchdata.runs[matchdata.tbatting]) / (matchdata.overs * 6 - matchdata.balls[matchdata.tbatting])) / 100;
        }
        else {
            document.getElementById("runRate").innerText = "RRR: " + Math.round(100 * matchdata.runs[matchdata.tfielding] / matchdata.overs) / 100;
        }
    }
    else {
        if (matchdata.balls[matchdata.tbatting] != 0) {
            document.getElementById("runRate").innerText = "CRR: " + Math.round(600 * matchdata.runs[matchdata.tbatting] / matchdata.balls[matchdata.tbatting]) / 100;
        }
    }

    document.getElementById("tbat").innerText = matchdata.teams[matchdata.tbatting];
    document.getElementById("tball").innerText = matchdata.teams[matchdata.tfielding];

    if (matchdata.currentBatters[0] != "" || matchdata.currentBatters[1] != "") {
        if (matchdata.striker == 0) {
            document.getElementById("batter1").innerText = matchdata.currentBatters[0] + "*";
            document.getElementById("batter2").innerText = matchdata.currentBatters[1];
        }
        else {
            document.getElementById("batter1").innerText = matchdata.currentBatters[0];
            document.getElementById("batter2").innerText = matchdata.currentBatters[1] + "*";
        }


        if (matchdata.currentBatters[0] != "") {
            document.getElementById("run1").innerText = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[0]].runs;
            document.getElementById("ball1").innerText = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[0]].balls;
            document.getElementById("4s1").innerText = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[0]].fours;
            document.getElementById("6s1").innerText = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[0]].sixes;
            document.getElementById("SR1").innerText = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[0]].sr;
        }
        if (matchdata.currentBatters[1] != "") {
            document.getElementById("run2").innerText = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[1]].runs;
            document.getElementById("ball2").innerText = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[1]].balls;
            document.getElementById("4s2").innerText = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[1]].fours;
            document.getElementById("6s2").innerText = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[1]].sixes;
            document.getElementById("SR2").innerText = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[1]].sr;
        }
    }
    if (matchdata.currentBowler != "") {
        document.getElementById("bowler").innerText = matchdata.currentBowler;
        document.getElementById("overs").innerText = matchdata.bowlingStat[matchdata.tfielding][matchdata.currentBowler].overs;
        document.getElementById("maiden").innerText = matchdata.bowlingStat[matchdata.tfielding][matchdata.currentBowler].maidens;
        document.getElementById("runs").innerText = matchdata.bowlingStat[matchdata.tfielding][matchdata.currentBowler].runs;
        document.getElementById("wickets").innerText = matchdata.bowlingStat[matchdata.tfielding][matchdata.currentBowler].wickets;
        document.getElementById("er").innerText = matchdata.bowlingStat[matchdata.tfielding][matchdata.currentBowler].er;
        document.getElementById("prevbowler").innerText = "";
        document.getElementById("prevovers").innerText = "";
        document.getElementById("prevmaiden").innerText = "";
        document.getElementById("prevruns").innerText = "";
        document.getElementById("prevwickets").innerText = "";
        document.getElementById("prever").innerText = "";
    }
    if (matchdata.prevBowler != matchdata.currentBowler && matchdata.prevBowler != "") {
        document.getElementById("bowler").innerText = matchdata.currentBowler + "*";
        document.getElementById("prevbowler").innerText = matchdata.prevBowler;
        document.getElementById("prevovers").innerText = matchdata.bowlingStat[matchdata.tfielding][matchdata.prevBowler].overs;
        document.getElementById("prevmaiden").innerText = matchdata.bowlingStat[matchdata.tfielding][matchdata.prevBowler].maidens;
        document.getElementById("prevruns").innerText = matchdata.bowlingStat[matchdata.tfielding][matchdata.prevBowler].runs;
        document.getElementById("prevwickets").innerText = matchdata.bowlingStat[matchdata.tfielding][matchdata.prevBowler].wickets;
        document.getElementById("prever").innerText = matchdata.bowlingStat[matchdata.tfielding][matchdata.prevBowler].er;
    }
    document.getElementById("commentary").innerHTML = `Inning ` + matchdata.inning + `:<br>`;
    for (i = matchdata.commentary.length - 1; i >= 0; i--) {
        document.getElementById("commentary").innerHTML += matchdata.commentary[i] + `<br>`;
    }
    document.getElementById("Extra").innerText = "Extras : " + matchdata.extras[matchdata.tbatting];
}

function endOverInning() {
    if (((matchdata.balls[matchdata.tbatting] / 6) == matchdata.overs || (matchdata.wickets[matchdata.tbatting] == 10)) && matchdata.inning == 1) {
        window.alert("New Inning");
        matchdata.tbatting = 1 - matchdata.tbatting;
        matchdata.tfielding = 1 - matchdata.tfielding;
        matchdata.inning = 2;
        document.getElementById("INN").innerText = "Inning : " + matchdata.inning;
        matchdata.currentBowler = "";
        matchdata.prevBowler = "";
        matchdata.currentBatters[0] = "";
        matchdata.currentBatters[1] = "";
        matchdata.commentary.push("Inning 1:");
        showBowler();
        // showinitBat();
    }
    else if ((matchdata.balls[matchdata.tbatting] / 6 == matchdata.overs || (matchdata.wickets[matchdata.tbatting] == 10) || matchdata.runs[matchdata.tbatting] > matchdata.runs[matchdata.tfielding]) && matchdata.inning == 2) {
        matchdata.matchEnd = 1;
        matchdata.winner = (matchdata.runs[0] > matchdata.runs[1]) ? 0 : 1;
        if (matchdata.runs[0] == matchdata.runs[1])
            matchdata.winner = 2;
        save();
        location.reload();
    }
    else if (matchdata.balls[matchdata.tbatting] % 6 == 0 && matchdata.balls[matchdata.tbatting] != 0) {
        matchdata.prevBowler = matchdata.currentBowler;
        matchdata.currentBowler = "";
        showBowler();
    }
    else if (matchdata.wickets[matchdata.tbatting] == 10) {
        window.alert("New Inning");
        document.getElementById("INN").innerText = "Inning : " + matchdata.inning;
        matchdata.tbatting = 1 - matchdata.tbatting;
        matchdata.tfielding = 1 - matchdata.tfielding;
        matchdata.inning = 2;
        showBowler();
    }
    save();
}

//buttons
function wicket(n) {
    // endOverInning();
    if (matchdata.matchEnd == 0) {
        flashBig("WICKET");
        let k = 0;
        if (n == -1) {
            n = document.getElementById("runOutruns").value;
            if (n == "") {
                window.alert("Please enter no.of runs for run out.");
                return;
            }
            k = 1;
        }
        matchdata.balls[matchdata.tbatting] += 1;
        cbat = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[matchdata.striker]];
        cbat.balls += 1;
        cbat.runs += n;
        cbat.sr = Math.round(10000 * cbat.runs / cbat.balls) / 100;
        if (n % 2 == 0) {
            cbat.out = 1;
            if (k == 0)
                commentaryUpdate("wicket");
            else
                commentaryUpdate("run out, " + n + " runs");
        }
        else {
            commentaryUpdate(matchdata.currentBatters[1 - matchdata.striker] + " run out, " + n + " runs");
            matchdata.striker = 1 - matchdata.striker;
            matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[matchdata.striker]].out = 1;
        }
        cball = matchdata.bowlingStat[matchdata.tfielding][matchdata.currentBowler];
        cball.overs *= 10;
        cball.overs += 1;
        cball.overs = Math.round(cball.overs) / 10;
        cball.er = Math.round(600 * cball.runs / (Math.trunc(cball.overs) * 6 + (cball.overs * 10) % 10)) / 100;
        cball.wickets += 1;
        matchdata.wickets[matchdata.tbatting] += 1;


        if ((cball.overs * 10) % 10 >= 6) {
            cball.overs = Math.round(cball.overs + 0.4);
            if (matchdata.currentOverRuns == 0) {
                cball.maidens += 1;
            }
            display();
            // matchdata.prevBowler = matchdata.currentBowler;
            // matchdata.currentBowler = "";
            matchdata.striker = 1 - matchdata.striker;
            document.getElementById("liveGame").hidden = true;
            matchdata.currentOverRuns = 0;
        }
        else {
            display();
        }

        matchdata.currentBatters[matchdata.striker] = "";
        if (matchdata.wickets[matchdata.tbatting] != 10) {
            shownewBat();
        }
        endOverInning();
        save();
        display();
        // shownewBat();
        disableButtons();
    }
}
function addRuns(n) {
    // endOverInning();
    if (matchdata.matchEnd == 0) {
        matchdata.runs[matchdata.tbatting] += n;
        matchdata.balls[matchdata.tbatting] += 1;
        matchdata.currentOverRuns += n;
        cbat = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[matchdata.striker]];
        cbat.runs += n;
        cbat.balls += 1;
        commentaryUpdate(n + " runs");
        if (n % 2 == 1) {
            matchdata.striker = (matchdata.striker + 1) % 2;
        }
        if (n == 4) {
            cbat.fours += 1;
            flashBig("FOUR");
        }
        else if (n == 6) {
            cbat.sixes += 1;
            flashBig("SIX");
        }
        cbat.sr = Math.round(10000 * cbat.runs / cbat.balls) / 100;
        cball = matchdata.bowlingStat[matchdata.tfielding][matchdata.currentBowler];
        cball.overs *= 10;
        cball.overs += 1;
        cball.overs = Math.round(cball.overs) / 10;
        cball.runs += n;
        cball.er = Math.round(600 * cball.runs / (Math.trunc(cball.overs) * 6 + (cball.overs * 10) % 10)) / 100;
        if ((cball.overs * 10) % 10 >= 6) {
            cball.overs = Math.round(cball.overs + 0.4);
            if (matchdata.currentOverRuns == 0) {
                cball.maidens += 1;
            }
            matchdata.striker = 1 - matchdata.striker;
            display();
            document.getElementById("liveGame").hidden = true;
            matchdata.currentOverRuns = 0;
            // endOverInning();
        }
        else {
            display();
        }
        endOverInning();
        // display();
        save();
        disableButtons();
    }

}
function wide() {
    if (matchdata.matchEnd == 0) {
        matchdata.runs[matchdata.tbatting] += 1;
        matchdata.currentOverRuns += 1;
        // cbat = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[matchdata.striker]];
        cball = matchdata.bowlingStat[matchdata.tfielding][matchdata.currentBowler];
        cball.runs += 1;
        cball.er = Math.round(600 * cball.runs / (Math.trunc(cball.overs) * 6 + (cball.overs * 10) % 10)) / 100;
        matchdata.extras[matchdata.tbatting] += 1;
        commentaryUpdate("wide ball, (1 extra)");
        display();
        save();
        disableButtons();
    }
}
function bye(s) {
    if (matchdata.matchEnd == 0) {
        n = 0;
        if (s == 0) n = document.getElementById("byeRuns").value;
        else n = document.getElementById("leg-byeRuns").value;
        if (n == "") {
            window.alert("Enter number of runs scored in bye/leg-bye ball");
            return;
        }
        matchdata.runs[matchdata.tbatting] += n;
        matchdata.extras[matchdata.tbatting] += n;
        // cbat = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[matchdata.striker]];
        cball = matchdata.bowlingStat[matchdata.tfielding][matchdata.currentBowler];
        cball.overs *= 10;
        cball.overs += 1;
        cball.overs = Math.round(cball.overs) / 10;
        cball.er = Math.round(600 * cball.runs / (Math.trunc(cball.overs) * 6 + (cball.overs * 10) % 10)) / 100;

        if (s == 0) commentaryUpdate("bye , " + n + " runs");
        else commentaryUpdate("leg-bye, " + n + " runs");

        if (n % 2 == 1) matchdata.striker = 1 - matchdata.striker;

        if ((cball.overs * 10) % 10 >= 6) {
            cball.overs = Math.round(cball.overs + 0.4);
            if (matchdata.currentOverRuns == 0) {
                cball.maidens += 1;
            }
            matchdata.striker = 1 - matchdata.striker;
            display();
            document.getElementById("liveGame").hidden = true;
            matchdata.currentOverRuns = 0;
            // endOverInning();
        }
        else {
            display();
        }
        endOverInning();
        save();
        disableButtons();
    }
}
function noBall() {
    if (matchdata.matchEnd == 0) {
        matchdata.runs[matchdata.tbatting] += 1;
        matchdata.currentOverRuns += 1;
        cbat = matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[matchdata.striker]];
        n = Number(prompt("Enter no.of runs scored on the no ball:"));
        while (isNaN(n)) {
            n = Number(prompt("Enter a valid number of runs:"));
        }
        cball = matchdata.bowlingStat[matchdata.tfielding][matchdata.currentBowler];
        cball.runs += 1;
        cbat.runs += n;
        matchdata.runs[matchdata.tbatting] += n;
        cball.runs += n;
        cbat.sr = Math.round(10000 * cbat.runs / cbat.balls) / 100;
        cball.er = Math.round(600 * cball.runs / (Math.trunc(cball.overs) * 6 + (cball.overs * 10) % 10)) / 100;
        commentaryUpdate("no ball, " + n + " runs");
        display();
        save();
        disableButtons();
        document.getElementById("freeHit").style.display = "flex";
        setTimeout(() => {
            document.getElementById("freeHit").style.display = "none";
            n = Number(prompt("Enter no.of runs scored on the free hit:"));
            while (isNaN(n)) {
                n = Number(prompt("Enter a valid number of runs:"));
            }
            cbat.runs += n;
            matchdata.runs[matchdata.tbatting] += n;
            cball.runs += n;
            cbat.sr = Math.round(10000 * cbat.runs / cbat.balls) / 100;
            cball.er = Math.round(600 * cball.runs / (Math.trunc(cball.overs) * 6 + (cball.overs * 10) % 10)) / 100;
            commentaryUpdate(n + " runs on the free hit");
            display();
            save();
            disableButtons();
        }, 2000);
    }
}

//player addition

function showBowler() {
    document.getElementById("liveGame").hidden = true;
    document.getElementById("NewBowlers").hidden = false;
}
function showinitBat() {
    document.getElementById("liveGame").hidden = true;
    document.getElementById("initialBatters").hidden = false;
}
function shownewBat() {
    document.getElementById("liveGame").hidden = true;
    document.getElementById("newBatter").hidden = false;
}
function initialBatters() {
    if ((document.getElementById("opener1").value == "") || (document.getElementById("opener2").value == "")) {
        window.alert('Enter names!!');
    }
    else if (document.getElementById("opener1").value == document.getElementById("opener2").value) {
        window.alert('Enter different openers!!');
    }
    else if (!checkOpeners(document.getElementById("opener1").value, document.getElementById("opener2").value, matchdata.tbatting)) {
        window.alert('Enter valid player names!!');
    }
    else {
        matchdata.battingStat[matchdata.tbatting][document.getElementById("opener1").value] = initBatter(document.getElementById("opener1").value);
        matchdata.battingStat[matchdata.tbatting][document.getElementById("opener2").value] = initBatter(document.getElementById("opener2").value);
        matchdata.currentBatters[0] = (document.getElementById("opener1").value);
        matchdata.currentBatters[1] = (document.getElementById("opener2").value);
        matchdata.striker = 0;
        document.getElementById("initialBatters").hidden = true;
        document.getElementById("liveGame").hidden = false;
        save();
        display();
    }
}
function newBatterAdd() {
    if ((document.getElementById("newBatterName").value == "")) {
        window.alert('Enter names!!');
    }
    else if ((document.getElementById("newBatterName").value) in matchdata.battingStat[matchdata.tbatting]) {
        window.alert('Enter new batsman!!');
    }
    else if (!checkPlayer(document.getElementById("newBatterName").value, matchdata.tbatting)) {
        window.alert('Enter valid player name!');
    }
    else {
        matchdata.currentBatters[matchdata.striker] = document.getElementById("newBatterName").value;
        matchdata.battingStat[matchdata.tbatting][matchdata.currentBatters[matchdata.striker]] = initBatter(document.getElementById("newBatterName").value);
        document.getElementById("newBatter").hidden = true;
        if (matchdata.currentBowler != "") {
            document.getElementById("liveGame").hidden = false;
        }
        display();
        save();
    }
}
function addBowler() {
    if ((document.getElementById("newBowler").value == "")) {
        window.alert('Enter names!!');
    }
    else if ((document.getElementById("newBowler").value == matchdata.prevBowler)) {
        window.alert('Enter next bowler!!');
    }
    else if (!checkPlayer(document.getElementById("newBowler").value, matchdata.tfielding)) {
        window.alert('Enter a valid player name');
    }
    else {
        matchdata.bowlingStat[matchdata.tfielding][document.getElementById("newBowler").value] = initBowler(document.getElementById("newBowler").value);
        matchdata.currentBowler = document.getElementById("newBowler").value;
        document.getElementById("NewBowlers").hidden = true;
        if (matchdata.currentBatters[0] != "" && matchdata.currentBatters[1] != "" && matchdata.balls[matchdata.tbatting] != 0) {
            document.getElementById("liveGame").hidden = false;
        }
        else if (matchdata.balls[matchdata.tbatting] == 0) {
            showinitBat();
        }
        else {
            shownewBat();
        }
        display();
        save();
    }
}

//Check if players present or not
function checkPlayer(s, i) {
    if (matchdata.players[i].includes(s)) {
        if (matchdata.inning == 2 && i == matchdata.tbatting)
            matchdata.battingOrderInn2.push(s);
        return true;
    }
    else if (matchdata.players[i].length >= 11) {
        return false;
    }
    matchdata.players[i].push(s);
    if (matchdata.inning == 2 && i == matchdata.tbatting)
        matchdata.battingOrderInn2.push(s);
    save();
    return true;
}
function checkOpeners(s1, s2, i) {
    if ((matchdata.players[i].includes(s1)) && (matchdata.players[i].includes(s2)))
        return true;
    else if ((matchdata.players[i].includes(s1)) && (matchdata.players[i].length >= 11))
        return false;
    else if (matchdata.players[i].includes(s1))
        matchdata.players[i].push(s2);
    else if ((matchdata.players[i].includes(s2)) && (matchdata.players[i].length >= 11))
        return false;
    else if (matchdata.players[i].includes(s2))
        matchdata.players[i].push(s1);
    else if (!((matchdata.players[i].includes(s1)) || (matchdata.players[i].includes(s2))) && (matchdata.players[i].length >= 10))
        return false;
    else if (!((matchdata.players[i].includes(s1)) || (matchdata.players[i].includes(s2)))) {
        matchdata.players[i].push(s1);
        matchdata.players[i].push(s2);
    }
    if (matchdata.inning == 2) {
        matchdata.battingOrderInn2.push(s1);
        matchdata.battingOrderInn2.push(s2);
    }
    save();
    return true;
}


//scorecard.html
function scorecard() {
    let b1 = document.getElementById("BattersI1");
    let f1 = document.getElementById("BowlersI1");
    let b2 = document.getElementById("BattersI2");
    let f2 = document.getElementById("BowlersI2");
    b2.hidden = "true";
    f2.hidden = "true";
    document.getElementById("inning2").hidden = true;
    document.getElementById("inning2h1").hidden = true;
    document.getElementById("inning2h2").hidden = true;
    if (matchdata.inning == 1) {
        k = matchdata.tbatting;
    }
    else {
        k = matchdata.tfielding;
    }
    for (let x of matchdata.players[k]) {
        if (x in matchdata.battingStat[k]) {
            // insert row for 'name' into table
            let row = b1.insertRow(-1);
            let c1 = row.insertCell(0);
            let c2 = row.insertCell(1);
            let c3 = row.insertCell(2);
            let c4 = row.insertCell(3);
            let c5 = row.insertCell(4);
            let c6 = row.insertCell(5);
            c1.innerText = x;
            if (matchdata.battingStat[k][x].out == 0) {
                c1.innerText = x + "(not out)";
            }
            c2.innerText = matchdata.battingStat[k][x].runs;
            c3.innerText = matchdata.battingStat[k][x].balls;
            c4.innerText = matchdata.battingStat[k][x].fours;
            c5.innerText = matchdata.battingStat[k][x].sixes;
            c6.innerText = matchdata.battingStat[k][x].sr;
        }
    }
    for (let x of matchdata.players[1 - k]) {
        if (x in matchdata.bowlingStat[1 - k]) {
            let row = f1.insertRow(-1);
            let c1 = row.insertCell(0);
            let c2 = row.insertCell(1);
            let c3 = row.insertCell(2);
            let c4 = row.insertCell(3);
            let c5 = row.insertCell(4);
            let c6 = row.insertCell(5);
            c1.innerText = x;
            c2.innerText = matchdata.bowlingStat[1 - k][x].overs;
            c3.innerText = matchdata.bowlingStat[1 - k][x].maidens;
            c4.innerText = matchdata.bowlingStat[1 - k][x].runs;
            c5.innerText = matchdata.bowlingStat[1 - k][x].wickets;
            c6.innerText = matchdata.bowlingStat[1 - k][x].er;
        }
    }
    if (matchdata.inning == 2) {
        b2.hidden = false;
        f2.hidden = false;
        document.getElementById("inning2").hidden = false;
        document.getElementById("inning2h1").hidden = false;
        document.getElementById("inning2h2").hidden = false;
        for (let x of matchdata.battingOrderInn2) {
            if (x in matchdata.battingStat[1 - k]) {
                let row = b2.insertRow(-1);
                let c1 = row.insertCell(0);
                let c2 = row.insertCell(1);
                let c3 = row.insertCell(2);
                let c4 = row.insertCell(3);
                let c5 = row.insertCell(4);
                let c6 = row.insertCell(5);
                c1.innerText = x;
                if (matchdata.battingStat[1 - k][x].out == 0) {
                    c1.innerText = x + "(not out)";
                }
                c2.innerText = matchdata.battingStat[1 - k][x].runs;
                c3.innerText = matchdata.battingStat[1 - k][x].balls;
                c4.innerText = matchdata.battingStat[1 - k][x].fours;
                c5.innerText = matchdata.battingStat[1 - k][x].sixes;
                c6.innerText = matchdata.battingStat[1 - k][x].sr;
            }
        }
        for (let x of matchdata.players[k]) {
            if (x in matchdata.bowlingStat[k]) {
                let row = f2.insertRow(-1);
                let c1 = row.insertCell(0);
                let c2 = row.insertCell(1);
                let c3 = row.insertCell(2);
                let c4 = row.insertCell(3);
                let c5 = row.insertCell(4);
                let c6 = row.insertCell(5);
                c1.innerText = x;
                c2.innerText = matchdata.bowlingStat[k][x].overs;
                c3.innerText = matchdata.bowlingStat[k][x].maidens;
                c4.innerText = matchdata.bowlingStat[k][x].runs;
                c5.innerText = matchdata.bowlingStat[k][x].wickets;
                c6.innerText = matchdata.bowlingStat[k][x].er;
            }
        }
    }
}

//summary.html
function showSummary() {
    if (matchdata.inning == 2 && (matchdata.wickets[matchdata.tbatting] == 10 || matchdata.runs[matchdata.tbatting] > matchdata.runs[matchdata.tfielding] || matchdata.balls[matchdata.tbatting] / 6 == matchdata.overs)) {
        if (matchdata.winner == matchdata.tfielding) {
            document.getElementById("winner").innerText = matchdata.teams[matchdata.winner] + " wins by " + Math.abs(matchdata.runs[0] - matchdata.runs[1]) + " runs!";
        }
        else if (matchdata.winner == 2) {
            document.getElementById("winner").innerText = "It's a tie!";
        }
        else {
            document.getElementById("winner").innerText = matchdata.teams[matchdata.winner] + " wins by " + (10 - matchdata.wickets[matchdata.winner]) + " wickets (" + (6 * matchdata.overs - matchdata.balls[matchdata.tbatting]) + " balls left)!";
        }
    }
    else {
        document.getElementById("winner").innerText = "Match is in progress";
    }
    save();
}
function resetMatch() {
    if (confirm("Are you sure you want to proceed?")) {
        // Code to execute if "yes" is clicked
        window.location.href = './setup.html';
        sessionStorage.clear();
    }
}

//onpageloading
document.addEventListener('DOMContentLoaded', () => {
    let currentPage = window.location.pathname;
    setupForm = document.getElementById("firstsetup");

    if (currentPage.includes("setup.html")) {
        if (matchdata.matchEnd == 1) {
            document.getElementById("mainBod").innerHTML = ("Match ended. Go to Summary to see the result. Go to Scorecard to see the statistics.");
        }
        else if (matchdata.matchEnd == 0) {
            document.getElementById("mainBod").innerHTML = ("Match is in progress. Move to Live.");
        }
        else {
            document.getElementById("splash-screen").style.display = "flex";
        }
    }

    else if (currentPage.includes("live.html")) {
        if (matchdata.matchEnd == 0) {
            document.getElementById("INN").innerText = "Inning : " + matchdata.inning;
            document.getElementById("team1").innerText = matchdata.teams[matchdata.tbatting];
            document.getElementById("stat1").innerText = " " + matchdata.runs[matchdata.tbatting] + "/" + matchdata.wickets[matchdata.tbatting] + " (" + Math.trunc(matchdata.balls[matchdata.tbatting] / 6) + "." + (matchdata.balls[matchdata.tbatting] % 6) + ")";
            document.getElementById("team2").innerText = matchdata.teams[matchdata.tfielding];
            if (matchdata.inning == 2) {
                document.getElementById("stat2").innerText = " " + matchdata.runs[matchdata.tfielding] + "/" + matchdata.wickets[matchdata.tfielding] + " (" + Math.trunc(matchdata.balls[matchdata.tfielding] / 6) + "." + matchdata.balls[matchdata.tfielding] % 6 + ")";
            }
            if (matchdata.currentBowler == "") {
                showBowler();
            }
            else if (matchdata.currentBatters[0] == "" && matchdata.currentBatters[1] == "") {
                showinitBat();
            }
            else if (matchdata.currentBatters[0] == "" || matchdata.currentBatters[1] == "") {
                shownewBat();
            }
            display();
        }
        else if (matchdata.matchEnd == 1) {
            document.getElementById("mainBod").innerHTML = ("Match ended. Go to Summary to see the result. Go to Scorecard to see the statistics.");
        }
        else {
            document.getElementById("mainBod").innerHTML = ("Enter team details in Home page to continue.");
        }
    }

    else if (currentPage.includes("scorecard.html")) {
        if (matchdata.matchEnd == -1) {
            document.getElementById("mainBod").innerHTML = ("Enter team details in Home page to continue.");
        }
        else {
            scorecard();
        }
    }

    else if (currentPage.includes("summary.html")) {
        if (matchdata.matchEnd == -1) {
            document.getElementById("mainBod").innerHTML = ("Enter team details in Home page to continue.");
        }
        else {
            showSummary();
        }
    }
});