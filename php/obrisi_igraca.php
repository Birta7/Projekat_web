<?php

session_start();

if (!isset($_SESSION["ulogovan"])) {
    http_response_code(403);
    echo "Pristup odbijen.";
    exit();
}

include "konekcija_sa_bazom.php";

$id = $_POST["id"] ?? 0;

$slikaUpit = $baza->prepare("SELECT slika FROM igraci WHERE id = :id");
$slikaUpit->bindValue(":id", $id);
$slikaRez = $slikaUpit->execute();
$slikaRed = $slikaRez->fetchArray(SQLITE3_ASSOC);

if ($slikaRed && $slikaRed["slika"] != "") {
    $putanjaSlike = __DIR__ . "/../uploads/" . $slikaRed["slika"];
    if (file_exists($putanjaSlike)) {
        unlink($putanjaSlike);
    }
}

$upit = $baza->prepare("DELETE FROM igraci WHERE id = :id");
$upit->bindValue(":id", $id);
$rezultat = $upit->execute();

if ($rezultat) {
    echo "Igrač uspešno obrisan.";
} else {
    echo "Greška pri brisanju.";
}

?>
