<?php

session_start();

if (!isset($_SESSION["ulogovan"])) {
    http_response_code(403);
    echo "Pristup odbijen.";
    exit();
}

include "konekcija_sa_bazom.php";

$id = $_POST["id"] ?? 0;
$ime = $_POST["ime"] ?? "";
$prezime = $_POST["prezime"] ?? "";
$datumRodjenja = $_POST["datumRodjenja"] ?? "";
$pozicija = $_POST["pozicija"] ?? "";
$jacaNoga = $_POST["jacaNoga"] ?? "";
$visina = $_POST["visina"] ?? 0;
$tezina = $_POST["tezina"] ?? 0;
$brojGolova = $_POST["brojGolova"] ?? 0;
$brojAsistencija = $_POST["brojAsistencija"] ?? 0;

$staraSlikaUpit = $baza->prepare("SELECT slika FROM igraci WHERE id = :id");
$staraSlikaUpit->bindValue(":id", $id);
$staraSlikaRez = $staraSlikaUpit->execute();
$staraSlikaRed = $staraSlikaRez->fetchArray(SQLITE3_ASSOC);
$nazivSlike = $staraSlikaRed["slika"];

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

    if ($nazivSlike != "") {
        $staraPutanja = $folder . $nazivSlike;
        if (file_exists($staraPutanja)) {
            unlink($staraPutanja);
        }
    }

    $noviNaziv = time() . "_" . rand(1000, 9999) . "." . $ekstenzija;
    $novaPutanja = $folder . $noviNaziv;

    move_uploaded_file($privremenaPutanja, $novaPutanja);
    $nazivSlike = $noviNaziv;
}

$upit = $baza->prepare("
UPDATE igraci SET
    ime = :ime,
    prezime = :prezime,
    datumRodjenja = :datumRodjenja,
    pozicija = :pozicija,
    jacaNoga = :jacaNoga,
    visina = :visina,
    tezina = :tezina,
    brojGolova = :brojGolova,
    brojAsistencija = :brojAsistencija,
    slika = :slika
WHERE id = :id
");

$upit->bindValue(":id", $id);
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
    echo "Igrač uspešno izmenjen.";
} else {
    echo "Greška pri izmeni.";
}

?>
