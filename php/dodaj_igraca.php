<?php

session_start();

if (!isset($_SESSION["ulogovan"])) {
    http_response_code(403);
    echo "Pristup odbijen.";
    exit();
}

include "konekcija_sa_bazom.php";

$ime = $_POST["ime"] ?? "";
$prezime = $_POST["prezime"] ?? "";
$datumRodjenja = $_POST["datumRodjenja"] ?? "";
$pozicija = $_POST["pozicija"] ?? "";
$jacaNoga = $_POST["jacaNoga"] ?? "";
$visina = $_POST["visina"] ?? 0;
$tezina = $_POST["tezina"] ?? 0;
$brojGolova = $_POST["brojGolova"] ?? 0;
$brojAsistencija = $_POST["brojAsistencija"] ?? 0;

$nazivSlike = "";

if (isset($_FILES["slika"]) && $_FILES["slika"]["error"] == 0) {
    $folder = __DIR__ . "/../uploads/";

    if (!file_exists($folder)) {
        mkdir($folder, 0777, true);
    }

    $originalniNaziv = $_FILES["slika"]["name"];
    $privremenaPutanja = $_FILES["slika"]["tmp_name"];

    $ekstenzija = strtolower(pathinfo($originalniNaziv, PATHINFO_EXTENSION));
    $dozvoljeneEkstenzije = ["jpg", "jpeg", "png", "gif", "webp"];

    if (!in_array($ekstenzija, $dozvoljeneEkstenzije)) {
        echo "Greška: Dozvoljeni su samo fajlovi slika.";
        exit();
    }

    $nazivSlike = time() . "_" . rand(1000, 9999) . "." . $ekstenzija;

    $novaPutanja = $folder . $nazivSlike;

    move_uploaded_file($privremenaPutanja, $novaPutanja);
}

$upit = $baza->prepare("
INSERT INTO igraci
(
    ime,
    prezime,
    datumRodjenja,
    pozicija,
    jacaNoga,
    visina,
    tezina,
    brojGolova,
    brojAsistencija,
    slika
)
VALUES
(
    :ime,
    :prezime,
    :datumRodjenja,
    :pozicija,
    :jacaNoga,
    :visina,
    :tezina,
    :brojGolova,
    :brojAsistencija,
    :slika
)
");

$upit->bindValue(":ime", $ime);
$upit->bindValue(":prezime", $prezime);
$upit->bindValue(":datumRodjenja", $datumRodjenja);
$upit->bindValue(":pozicija", $pozicija);
$upit->bindValue(":jacaNoga", $jacaNoga);
$upit->bindValue(":visina", $visina);
$upit->bindValue(":tezina", $tezina);
$upit->bindValue(":brojGolova", $brojGolova);
$upit->bindValue(":brojAsistencija", $brojAsistencija);
$upit->bindValue(":slika", $nazivSlike);

$rezultat = $upit->execute();

if ($rezultat) {
    echo "Igrač uspešno dodat.";
} else {
    echo "Greška pri dodavanju.";
}

?>
