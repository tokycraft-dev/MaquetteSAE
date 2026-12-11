<?php
    include_once("fonctions/fonctions_verif.php");
    if (session_status() == PHP_SESSION_NONE) {
        session_start();
    }
    
    if (! verif_role('any')) {
        header("Location: index.php");
        exit;
    }
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="style/style_jeu.css">
    <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&display=swap" rel="stylesheet">
    <script src="script/L4.js" defer></script>
    <title>Escape Game</title>
</head>
<body>
    <div class="stars"></div>
    <div class="sun"></div>
    <div class="mountains"></div>
    <div class="grid"></div>
    <header class="navbar">
        <a href="index.php" class="logo">LOGO</a>
        <nav class="nav-links">
            <a href="index.php" class="active">Catalogue</a>
            <a href="PagePopulaire.php">Populaires</a>
            <a href="PageLeaderboard.php">Leaderboard</a>
        </nav>
        <div class="nav-actions">
            <?php
                if (isset($_SESSION["login"])) {
                    echo "<a href='PageDeProfil.php' class='btn btn-ghost'>Profil</a>";
                }
                else {
                    echo "<a href='PageDeConnexion.php' class='btn btn-ghost'>Profil</a>";
                }
            ?>
            <?php
                if (isset($_SESSION["login"])) {
                    echo "<a href='PageDeProfil.php' class='btn btn-main'>Connexion</a>";
                }
                else {
                    echo "<a href='PageDeConnexion.php' class='btn btn-main'>Connexion</a>";
                }
            ?>
        </div>
    </header>

    <script src="script/script.js"></script>

    <main class="ecran_jeu">
        <h2 class="titre_jeu">Escape Game</h2>

        <div class="zone_jeu">
            <!-- Carte interactive -->
            <div class="map-zone">
                <map name="ecole">
        <!-- Zone BA1 Garros avec décroché supérieur -->
            <area name="BA1_GARROS" shape="poly" coords="245,94,245,86,256,86,256,80,274,80,274,94,285,94,287,253,247,253" alt="GARROS" />

        <!-- Zone BA2 Boucher avec forme en L précise -->
            <area name="BA2_BOUCHER" shape="poly" coords="232,254,359,254,359,380,283,380,283,292,232,292" alt="BOUCHER" />

        <!-- Zone BA3 Bastié suivant l'inclinaison du plan -->
            <area name="BA3_BASTIE" shape="poly" coords="360,91,724,89,725,282,362,284" alt="BASTIE" />

        <!-- Zone BA4 St-Exupéry avec mur gauche incliné et décrochés -->
            <area name="BA4_ST-EXUPERY" shape="poly" coords="100,385,109,385,109,382,141,382,141,379,158,379,158,383,167,383,167,392,220,393,222,395,220,467,167,463,160,460,70,457" alt="ST-EXUPERY" />

        <!-- Zone BA5 Mermoz avec encoche droite et double aile -->
            <area name="BA5_MERMOZ" shape="poly" coords="481,332,619,336,623,343,623,375,633,377,633,388,642,388,642,384,672,383,673,430,533,426,535,381,481,381" alt="MERMOZ" />

        <!-- Zone BA6 Blériot (ellipse approchée par un polygone) -->
            <area name="BA6_BLERIOT" shape="poly" coords="480,435,479,442,478,449,475,456,472,462,468,468,462,474,457,478,450,482,443,485,436,488,428,489,420,490,412,489,404,488,397,485,390,482,383,478,378,474,372,468,368,462,365,456,362,449,361,442,360,435,361,428,362,421,365,414,368,408,372,402,378,396,383,392,390,388,397,385,404,382,412,381,420,380,428,381,436,382,443,385,450,388,457,392,462,396,468,402,472,408,475,414,478,421,479,428" alt="BLERIOT" />

        <!-- Zone BA7 Ancienne Loge Gardien (rectangle) -->
            <area name="BA7_AncienneLogeGardien" shape="poly" coords="536,474,692,474,692,525,536,525" alt="AncienneLogeGardien" />

        <!-- Zone BA8 Modulaires avec décrochés latéraux -->
            <area name="BA8_modulaires" shape="poly" coords="239,462,332,463,332,492,341,493,341,520,222,519,222,491,238,491" alt="modulaires" />
        </map>
                <div class="map-wrapper">
                    <img usemap="#ecole" src="public/images/MapL4.png" alt="map ecole" class="map-image" />
                    <canvas class="map-canvas"></canvas>
                </div>
            </div>

            <!-- Panneau de jeu -->
            <aside class="panneau">
                <div class="stats">
                    <div class="vies">
                        <img class="coeur" src="public/images/coeur.png" alt="vie 1">
                        <img class="coeur" src="public/images/coeur.png" alt="vie 2">
                        <img class="coeur" src="public/images/coeur.png" alt="vie 3">
                    </div>
                    <div class="Timer">50 s</div>
                    <div class="Score">0 / 8</div>
                </div>

                <div class="Enigme">Sélectionner un bâtiment pour commencer.</div>

                <div class="reponse">
                    <label for="proposition" class="sr-only">Votre réponse</label>
                    <input type="text" id="proposition" name="proposition" placeholder="Votre réponse" required>
                    <button type="button" id="btnValider" class="btn btn-main">Valider</button>
                </div>
            </aside>
        </div>
    </main>

    <!-- Pop-up de fin de partie -->
    <div class="popup-fin" id="popupFin" hidden>
        <div class="popup-fin-boite" role="dialog" aria-modal="true" aria-labelledby="popupFinTitre">
            <h2 id="popupFinTitre">Partie terminée</h2>
            <p class="popup-score" id="popupScore">0 / 8</p>
            <p class="popup-detail" id="popupDetail"></p>
            <div class="popup-actions">
                <button type="button" class="btn btn-ghost" id="btnQuitter">Quitter</button>
                <button type="button" class="btn btn-main" id="btnRejouer">Rejouer</button>
            </div>
        </div>
    </div>
</body>
</html>
