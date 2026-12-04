<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="style/style_jeu.css">
    <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&display=swap" rel="stylesheet">

    <title>Page de jeu</title>
    <?php
    if (session_status() == PHP_SESSION_NONE) {
        session_start();
    }
    ?>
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

    <map name="ecole">
        <area name="BA1_GARROS" shape="rect" coords="0,0,120,120" href="PageBA1.html" alt="GARROS" />
        <area name="BA2_BOUCHER" shape="" coords="" href="PageBA2" alt="BOUCHER" />
        <area name="BA3_BASTIE" shape="" coords="" href="PageBA3" alt="BASTIE" />
        <area name="BA4_ST-EXUPERY" shape="" coords="" href="PageBA4" alt="ST-EXUPERY" />
        <area name="BA5_MERMOZ" shape="" coords="" href="PageBA5" alt="MERMOZ" />
        <area name="BA6_BLERIOT" shape="" coords="" href="PageBA6" alt="BLERIOT" />
        <area name="BA7_AncienneLogeGardien" shape="" coords="" href="PageBA7" alt="AncienneLogeGardien" />
        <area name="BA8_modulaires" shape="" coords="" href="PageBA8" alt="modulaires" />

    </map>
    <img usemap="#ecole"
         src="images/MapL4.png"
         alt="map ecole" />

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
<div class="ecran_jeu">
    <p>Jeu</p>
</div>
<div class="titre_jeu">
    <p>Nom du jeu</p>
</div>
</body>
</html>