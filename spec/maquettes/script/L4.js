const enigmes = {
    "BA1_GARROS": {
        question: "Un avion perd 50 % de son altitude à chaque palier. S'il démarre à 3 200 m, quelle est son altitude après 5 paliers ?",
        reponse: "100"
    },
    "BA2_BOUCHER": {
        question: "Quelle est la valeur de x tel que : ln(2x - 5) = 0 ?",
        reponse: "3"
    },
    "BA3_BASTIE": {
        question: "Pour f(x) = -2x² + 24x + 10, pour quelle valeur de x le maximum est-il atteint ?",
        reponse: "6"
    },
    "BA4_ST-EXUPERY": {
        question: "Un pilote réussit un atterrissage avec une probabilité p = 0,8. Sur 15 essais, quelle est l'espérance E(X) ?",
        reponse: "12"
    },
    "BA5_MERMOZ": {
        question: "Résolvez : e^(3x - 12) = 1. Quelle est la valeur de x ?",
        reponse: "4"
    },
    "BA6_BLERIOT": {
        question: "Pour u(2 ; -1 ; 4) et v(3 ; 2 ; k), quelle valeur de k rend u et v orthogonaux ?",
        reponse: "-1"
    },
    "BA7_AncienneLogeGardien": {
        question: "Calculez l'intégrale de 0 à 4 de f(x) = 3x².",
        reponse: "64"
    },
    "BA8_modulaires": {
        question: "Quelle est la limite en +∞ de f(x) = (10x² + 3x - 1) / (2x² + 5) ?",
        reponse: "5"
    }
};

const DUREE_ENIGME = 50; // secondes par énigme

const divEnigme = document.querySelector('.Enigme');
const divScore = document.querySelector('.Score');
const divTimer = document.querySelector('.Timer');
const coeurs = document.querySelectorAll('.vies .coeur');
const zones = document.querySelectorAll('area');
const imgCarte = document.querySelector('.map-image');
const canvas = document.querySelector('.map-canvas');
const ctx = canvas.getContext('2d');
const inputReponse = document.getElementById('proposition');
const btnValider = document.getElementById('btnValider');
const popupFin = document.getElementById('popupFin');
const popupScore = document.getElementById('popupScore');
const popupDetail = document.getElementById('popupDetail');
const btnRejouer = document.getElementById('btnRejouer');
const btnQuitter = document.getElementById('btnQuitter');

// État du jeu
const totalEnigmes = Object.keys(enigmes).length;
const batimentsResolus = new Set();
const batimentsEchoues = new Set();
const essaisParBatiment = {};
let batimentActuel = null;
let batimentSurvole = null;
let partieTerminee = false;
let tempsRestant = DUREE_ENIGME;
let tempsTotal = 0; // temps cumulé passé sur les énigmes
let intervalleChrono = null;

Object.keys(enigmes).forEach(nom => {
    essaisParBatiment[nom] = 3;
});

// Texte de l'énigme + état (couleur gérée par le CSS : neutre, succes, erreur, info)
function afficherMessage(texte, etat = 'neutre') {
    divEnigme.textContent = texte;
    divEnigme.dataset.etat = etat;
}

// Coeurs de vie : les coeurs de droite sont grisés en premier
function afficherVies(n) {
    coeurs.forEach((coeur, i) => {
        coeur.classList.toggle('perdu', i >= n);
    });
}

// Petite secousse de la case énigme quand on clique sur un autre bâtiment pendant une énigme
function secouerEnigme() {
    divEnigme.classList.remove('secousse');
    void divEnigme.offsetWidth; // relance l'animation
    divEnigme.classList.add('secousse');
}
divEnigme.addEventListener('animationend', () => divEnigme.classList.remove('secousse'));

// Calage du canvas sur la taille d'origine de l'image (les coordonnées des zones sont dans cet espace)
function ajusterCanvas() {
    canvas.width = imgCarte.naturalWidth || 873;
    canvas.height = imgCarte.naturalHeight || 553;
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

// ---- Chrono de 50 secondes par énigme ----
function afficherTemps() {
    divTimer.textContent = `${tempsRestant} s`;
    // Le temps n'est visible que pendant une énigme
    divTimer.classList.toggle('actif', batimentActuel !== null);
    divTimer.classList.toggle('urgent', batimentActuel !== null && tempsRestant <= 10);
}

function arreterChrono() {
    clearInterval(intervalleChrono);
    intervalleChrono = null;
}

function reinitialiserChrono() {
    arreterChrono();
    tempsRestant = DUREE_ENIGME;
    afficherTemps();
}

function demarrerChrono() {
    reinitialiserChrono();
    intervalleChrono = setInterval(() => {
        tempsRestant--;
        tempsTotal++;
        afficherTemps();
        if (tempsRestant <= 0) {
            tempsEcoule();
        }
    }, 1000);
}

// Temps écoulé : l'énigme est perdue, on peut choisir un autre bâtiment
function tempsEcoule() {
    if (!batimentActuel) return;

    const nomPerdu = batimentActuel;
    const zoneCourante = document.querySelector(`area[name="${nomPerdu}"]`);
    batimentsEchoues.add(nomPerdu);
    if (zoneCourante) zoneCourante.classList.add('echoue');

    batimentActuel = null;
    inputReponse.value = "";
    afficherVies(0);
    reinitialiserChrono();
    redessinerZones();

    if (!verifierFinPartie()) {
        afficherMessage(`Temps écoulé ! La réponse était : ${enigmes[nomPerdu].reponse}. Sélectionner un autre bâtiment.`, 'erreur');
    }
}

function afficherPopupFin() {
    popupScore.textContent = `${batimentsResolus.size} / ${totalEnigmes}`;
    popupDetail.textContent = `Temps passé sur les énigmes : ${formaterTemps(tempsTotal)}`;
    popupFin.hidden = false;
    btnRejouer.focus();
}

function verifierFinPartie() {
    if (batimentsResolus.size + batimentsEchoues.size === totalEnigmes) {
        partieTerminee = true;
        reinitialiserChrono();
        inputReponse.disabled = true;
        btnValider.textContent = "Rejouer"; // une fois la pop-up fermée, ce bouton relance la partie
        afficherMessage(
            `Partie terminée ! Score final : ${batimentsResolus.size} / ${totalEnigmes}.`,
            batimentsEchoues.size === 0 ? 'succes' : 'neutre'
        );
        // Petit délai pour voir la dernière zone changer de couleur
        setTimeout(afficherPopupFin, 600);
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

        divScore.textContent = `${batimentsResolus.size} / ${totalEnigmes}`;
        batimentActuel = null;
        inputReponse.value = "";
        afficherVies(3);
        reinitialiserChrono();
        redessinerZones();

        if (!verifierFinPartie()) {
            afficherMessage("Bonne réponse ! Sélectionner un autre bâtiment.", 'succes');
        }
    } else {
        essaisParBatiment[batimentActuel]--;
        afficherVies(essaisParBatiment[batimentActuel]);

        if (essaisParBatiment[batimentActuel] <= 0) {
            const nomPerdu = batimentActuel;
            batimentsEchoues.add(batimentActuel);
            if (zoneCourante) zoneCourante.classList.add('echoue');

            batimentActuel = null;
            inputReponse.value = "";
            reinitialiserChrono();
            redessinerZones();

            if (!verifierFinPartie()) {
                afficherMessage(`Échec sur ce bâtiment. La réponse était : ${enigmes[nomPerdu].reponse}. Sélectionner un autre bâtiment.`, 'erreur');
            }
        } else {
            afficherMessage("Mauvaise réponse. " + enigmes[batimentActuel].question, 'erreur');
            inputReponse.value = "";
            inputReponse.focus();
        }
    }
}

zones.forEach(zone => {
    zone.addEventListener('mouseenter', function() {
        // Pendant une énigme, seuls les autres bâtiments sont verrouillés : pas de surbrillance
        if (batimentActuel && this.getAttribute('name') !== batimentActuel) return;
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

        // Une énigme est en cours : impossible de changer de bâtiment
        if (batimentActuel) {
            if (nomBatiment === batimentActuel) {
                inputReponse.focus();
            } else {
                secouerEnigme();
            }
            return;
        }

        if (batimentsResolus.has(nomBatiment)) {
            afficherMessage("Ce bâtiment a déjà été résolu. Sélectionner un autre bâtiment.", 'info');
            return;
        }

        if (batimentsEchoues.has(nomBatiment)) {
            afficherMessage(`Échec déjà enregistré sur ce bâtiment. La réponse était : ${enigmes[nomBatiment].reponse}.`, 'erreur');
            return;
        }

        batimentActuel = nomBatiment;
        afficherMessage(enigmes[batimentActuel].question, 'neutre');
        afficherVies(essaisParBatiment[batimentActuel]);
        inputReponse.value = "";
        inputReponse.focus();
        demarrerChrono();
        redessinerZones();
    });
});

btnValider.addEventListener('click', function() {
    if (partieTerminee) {
        location.reload(); // rejouer
        return;
    }
    validerReponse();
});

// Pop-up de fin : Rejouer / Quitter, ou clic à l'extérieur (ou Échap) pour rester sur la page
btnRejouer.addEventListener('click', () => location.reload());
btnQuitter.addEventListener('click', () => { window.location.href = 'index.php'; });
popupFin.addEventListener('click', event => {
    if (event.target === popupFin) popupFin.hidden = true;
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') popupFin.hidden = true;
});

inputReponse.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        validerReponse();
    }
});

// État initial
afficherVies(3);
afficherTemps();

// Outil temporaire de calibrage des coordonnées (tient compte de la taille affichée de la carte)
imgCarte.addEventListener('click', function(event) {
    const rect = imgCarte.getBoundingClientRect();
    const x = Math.round((event.clientX - rect.left) * imgCarte.naturalWidth / rect.width);
    const y = Math.round((event.clientY - rect.top) * imgCarte.naturalHeight / rect.height);
    console.log(`Coordonnée cliquée : ${x},${y}`);
});
