<?php
    if (session_status() == PHP_SESSION_NONE) {
        session_start();
    }
    
    function captcha_generer_code() {
        $caracteres = 'ABCEFGHjKLMNPqRSTUVWXYZ23456789';
        $code = '';
        for ($i = 0; $i < 6; $i++) {
            $code = $code.$caracteres[random_int(0, mb_strlen($caracteres) - 1)];
        }
        $_SESSION['captcha'] = $code;
        $_SESSION['captcha_time'] = time();
        return $code;
    }
    
    function captcha_valide(string $saisie) {
        $ok = isset($_SESSION['captcha'], $_SESSION['captcha_time']) && (time() - $_SESSION['captcha_time']) <= 180 && strtoupper($_SESSION['captcha']) === strtoupper(trim($saisie));
        unset($_SESSION['captcha'], $_SESSION['captcha_time']);
    
        return $ok;
    }
    
    function captcha_formulaire_ok() {
        if (!empty($_POST['site_web'])) {
            captcha_valide('');
            return false;
        }
        return captcha_valide($_POST['captcha']);
    }
