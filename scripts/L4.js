const enigmes = {
    "BA1_GARROS": {
        question: "[Garros] Un avion perd 50 % de son altitude à chaque palier. S'il démarre à 3 200 m, quelle est son altitude après 5 paliers ?",
        reponse: "100"
    },
    "BA2_BOUCHER": {
        question: "[Boucher] Quelle est la valeur de x tel que : ln(2x - 5) = 0 ?",
        reponse: "3"
    },
    "BA3_BASTIE": {
        question: "[Bastié] Pour f(x) = -2x² + 24x + 10, pour quelle valeur de x le maximum est-il atteint ?",
        reponse: "6"
    },
    "BA4_ST-EXUPERY": {
        question: "[St-Exupéry] Un pilote réussit un atterrissage avec une probabilité p = 0,8. Sur 15 essais, quelle est l'espérance E(X) ?",
        reponse: "12"
    },
    "BA5_MERMOZ": {
        question: "[Mermoz] Résolvez : e^(3x - 12) = 1. Quelle est la valeur de x ?",
        reponse: "4"
    },
    "BA6_BLERIOT": {
        question: "[Blériot] Pour u(2 ; -1 ; 4) et v(3 ; 2 ; k), quelle valeur de k rend u et v orthogonaux ?",
        reponse: "-1"
    },
    "BA7_AncienneLogeGardien": {
        question: "[Ancienne Loge] Calculez l'intégrale de 0 à 4 de f(x) = 3x².",
        reponse: "64"
    },
    "BA8_modulaires": {
        question: "[Modulaires] Quelle est la limite en +∞ de f(x) = (10x² + 3x - 1) / (2x² + 5) ?",
        reponse: "5"
    }
};

const divEnigme = document.querySelector('.Enigme');
const divScore = document.querySelector('.Score');
const divTimer = document.querySelector('.Timer');
const divEssais = document.querySelector('.Essais');
const zones = document.querySelectorAll('area');
const imgCarte = document.querySelector('.map-image');
const canvas = document.querySelector('.map-canvas');
const ctx = canvas.getContext('2d');
const inputReponse = document.getElementById('proposition');
const btnValider = document.querySelector('button');

// État du jeu
const totalEnigmes = Object.keys(enigmes).length;
const batimentsResolus = new Set();
const batimentsEchoues = new Set();
const essaisParBatiment = {};
let batimentActuel = null;
let batimentSurvole = null;
let partieTerminee = false;
let secondesEcoulees = 0;

Object.keys(enigmes).forEach(nom => {
    essaisParBatiment[nom] = 3;
});

// Calage du canvas sur les dimensions de l'image
function ajusterCanvas() {
    canvas.width = imgCarte.clientWidth;
    canvas.height = imgCarte.clientHeight;
    redessinerZones();
}

function dessinerZone(zone, couleurFond, couleurBordure) {
    const forme = zone.getAttribute('shape');
    const coords = zone.getAttribute('coords').split(',').map(Number);

    ctx.beginPath();

    if (forme === 'rect') {
        ctx.rect(coords[0], coords[1], coords[2] - coords[0], coords[3] - coords[1]);
    } else if (forme === 'circle') {
        ctx.arc(coords[0], coords[1], coords[2], 0, Math.PI * 2);
    } else if (forme === 'poly') {
        ctx.moveTo(coords[0], coords[1]);
        for (let i = 2; i < coords.length; i += 2) {
            ctx.lineTo(coords[i], coords[i + 1]);
        }
        ctx.closePath();
    }

    ctx.fillStyle = couleurFond;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = couleurBordure;
    ctx.stroke();
}

function redessinerZones() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    zones.forEach(zone => {
        const nom = zone.getAttribute('name');

        if (batimentsResolus.has(nom)) {
            dessinerZone(zone, 'rgba(40, 167, 69, 0.3)', '#1e7e34');
        } else if (batimentsEchoues.has(nom)) {
            dessinerZone(zone, 'rgba(220, 53, 69, 0.3)', '#bd2130');
        } else if (nom === batimentActuel) {
            dessinerZone(zone, 'rgba(255, 193, 7, 0.3)', '#ffe600');
        } else if (nom === batimentSurvole) {
            dessinerZone(zone, 'rgba(38, 0, 255, 0.25)', '#6A00FF');
        }
    });
}

if (imgCarte.complete) {
    ajusterCanvas();
} else {
    imgCarte.addEventListener('load', ajusterCanvas);
}

function formaterTemps(secondes) {
    const minutes = String(Math.floor(secondes / 60)).padStart(2, '0');
    const sec = String(secondes % 60).padStart(2, '0');
    return `${minutes}:${sec}`;
}

// Timer en direct
const intervalleTimer = setInterval(() => {
    secondesEcoulees++;
    divTimer.textContent = `Temps : ${formaterTemps(secondesEcoulees)}`;
}, 1000);

function verifierFinPartie() {
    if (batimentsResolus.size + batimentsEchoues.size === totalEnigmes) {
        partieTerminee = true;
        clearInterval(intervalleTimer);
        inputReponse.disabled = true;
        btnValider.disabled = true;
        divEnigme.textContent = `Partie terminée en ${formaterTemps(secondesEcoulees)} ! Score final : ${batimentsResolus.size} / ${totalEnigmes}.`;
        divEnigme.style.color = batimentsEchoues.size === 0 ? "green" : "blue";
        return true;
    }
    return false;
}

function validerReponse() {
    if (!batimentActuel || partieTerminee) return;

    const zoneCourante = document.querySelector(`area[name="${batimentActuel}"]`);

    if (inputReponse.value.trim() === enigmes[batimentActuel].reponse) {
        batimentsResolus.add(batimentActuel);
        if (zoneCourante) zoneCourante.classList.add('resolu');

        divScore.textContent = `Énigmes résolues : ${batimentsResolus.size} / ${totalEnigmes}`;
        batimentActuel = null;
        inputReponse.value = "";
        divEssais.textContent = "Essais restants : -";
        redessinerZones();

        if (!verifierFinPartie()) {
            divEnigme.textContent = "Bonne réponse ! Sélectionner un autre bâtiment.";
            divEnigme.style.color = "green";
        }
    } else {
        essaisParBatiment[batimentActuel]--;
        divEssais.textContent = `Essais restants pour ce bâtiment : ${essaisParBatiment[batimentActuel]}`;

        if (essaisParBatiment[batimentActuel] <= 0) {
            batimentsEchoues.add(batimentActuel);
            if (zoneCourante) zoneCourante.classList.add('echoue');

            batimentActuel = null;
            inputReponse.value = "";
            divEssais.textContent = "Essais restants : 0";
            redessinerZones();

            if (!verifierFinPartie()) {
                divEnigme.textContent = "Échec sur ce bâtiment (3 essais épuisés). Sélectionner un autre bâtiment.";
                divEnigme.style.color = "red";
            }
        } else {
            divEnigme.textContent = `Mauvaise réponse (il reste ${essaisParBatiment[batimentActuel]} essai(s)). ` + enigmes[batimentActuel].question;
            divEnigme.style.color = "red";
            inputReponse.value = "";
            inputReponse.focus();
        }
    }
}

zones.forEach(zone => {
    zone.addEventListener('mouseenter', function() {
        batimentSurvole = this.getAttribute('name');
        redessinerZones();
    });

    zone.addEventListener('mouseleave', function() {
        batimentSurvole = null;
        redessinerZones();
    });

    zone.addEventListener('click', function() {
        if (partieTerminee) return;

        const nomBatiment = this.getAttribute('name');

        if (batimentsResolus.has(nomBatiment)) {
            divEnigme.textContent = "Ce bâtiment a déjà été résolu. Sélectionner un autre bâtiment.";
            divEnigme.style.color = "gray";
            return;
        }

        if (batimentsEchoues.has(nomBatiment)) {
            divEnigme.textContent = "Échec déjà enregistré sur ce bâtiment (3 essais épuisés).";
            divEnigme.style.color = "red";
            return;
        }

        batimentActuel = nomBatiment;
        divEnigme.textContent = enigmes[batimentActuel].question;
        divEnigme.style.color = "black";
        divEssais.textContent = `Essais restants pour ce bâtiment : ${essaisParBatiment[batimentActuel]}`;
        inputReponse.value = "";
        inputReponse.focus();
        redessinerZones();
    });
});

btnValider.addEventListener('click', validerReponse);

inputReponse.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        validerReponse();
    }
});

// Outil temporaire de calibrage des coordonnées
imgCarte.addEventListener('click', function(event) {
    const rect = imgCarte.getBoundingClientRect();
    const x = Math.round(event.clientX - rect.left);
    const y = Math.round(event.clientY - rect.top);
    console.log(`Coordonnée cliquée : ${x},${y}`);
});