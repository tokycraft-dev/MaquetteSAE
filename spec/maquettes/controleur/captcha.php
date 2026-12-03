<?php
require_once("/../fonctions/fonctions_captcha.php");

$code = captcha_generer_code();

$largeur = 180;
$hauteur = 60;
$img = imagecreatetruecolor($largeur, $hauteur);

imagefill($img, 0, 0, imagecolorallocate($img, 73, 13, 87));

$couleur_ligne = [imagecolorallocate($img, 253, 46, 243),
                  imagecolorallocate($img, 131, 14, 104),
                  imagecolorallocate($img, 32, 7, 64),
                  imagecolorallocate($img, 255, 162, 29),
                  imagecolorallocate($img, 255, 194, 26)];

for ($i = 0; $i < 10; $i++) {
    $c = $couleur_ligne[random_int(0, count($couleur_ligne) - 1)];
    imageline($img, random_int(0, $largeur), random_int(0, $hauteur),
                    random_int(0, $largeur), random_int(0, $hauteur), $c);
}

$couleur_point = [imagecolorallocate($img, 253, 46, 243),
                  imagecolorallocate($img, 131, 14, 104),
                  imagecolorallocate($img, 32, 7, 64)];

for ($i = 0; $i < 160; $i++) {
    imagesetpixel($img, random_int(0, $largeur - 1), random_int(0, $hauteur - 1), $couleur_point[random_int(0, count($couleur_point) - 1)]);
}

$couleur_lettre = [imagecolorallocate($img, 250, 151, 103),
                   imagecolorallocate($img, 246, 99, 169),
                   imagecolorallocate($img, 150, 57, 187),
                   imagecolorallocate($img, 114, 212, 231),
                   imagecolorallocate($img, 255, 255, 255)];

$x = 14;
foreach (str_split($code) as $lettre) {
    $c = $couleur_lettre[random_int(0, count($couleur_lettre) - 1)];
    imagestring($img, 5, $x, random_int(18, 28), $lettre, $c);
    $x += 30;
}

// recommendation IA
header('Content-Type: image/png');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

imagepng($img);
