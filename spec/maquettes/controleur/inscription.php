<?php
    include("../fonctions/fonctions_connexion.php");

    include_once("../fonctions/fonctions_captcha.php");
    if (!captcha_formulaire_ok()) {
        header("Location: ../PageInscription.php?erreur=captcha");
        exit;
    }

    if(isset($_POST["identifiant"], $_POST["motdepasse"], $_POST["motdepasse_confirmation"])){
        $login = $_POST["identifiant"];
        $mdp = $_POST["motdepasse"];
        $mdp_c = $_POST["motdepasse_confirmation"];
        $connexion = connecter("localhost","sae_user","sae_user");
        $base = "sae_db";
        $table = "utilisateur";
        if (! in($login, $connexion, $base, $table)){
            if ($mdp == $mdp_c) {
                if (verif_motdepasse_solide($mdp)) {
                    $result = inscription($login, $mdp, $connexion, $base, $table);
                    if ($result == 0) {
                        header("location: ../PageDeConnexion.php?inscription=1");
                        exit;
                    }
                    else {
                        header("location: ../PageInscription.php?erreur=2");
                        exit;
                    }
                }
                else    {
                    header("location: ../PageInscription.php?erreur=4");
                    exit;
                }
            }
            else {
                    header("location: ../PageInscription.php?erreur=3");
                    exit;
            }
        }
        else {
            header("Location: ../PageInscription.php?erreur=1");
            exit;
        }
    }
