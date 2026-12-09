// Affiche les coeurs de vie
document.addEventListener('DOMContentLoaded', () => {
    const essais = document.querySelector('.Essais');
    const coeurs = document.querySelectorAll('.vies .coeur');
    if (!essais || coeurs.length === 0) return;

    const max = coeurs.length; // 3 coeurs

    function majCoeurs() {
        const trouve = essais.textContent.match(/\d+/);
        // Pas de nombre ; aucun bâtiment choisi, tous les coeurs sont pleins
        const restants = trouve ? Math.min(parseInt(trouve[0], 10), max) : max;
        coeurs.forEach((coeur, i) => {
            // Le dernier coeur (à droite) est perdu en premier
            coeur.classList.toggle('perdu', i >= restants);
        });
    }

    // Se déclenche à chaque fois que L4.js change le texte des essais
    new MutationObserver(majCoeurs).observe(essais, {
        childList: true,
        characterData: true,
        subtree: true
    });

    majCoeurs();
});
