<?php

$putanja = __DIR__ . "/../baza.db";

$baza = new SQLite3($putanja);

$baza->exec("
CREATE TABLE IF NOT EXISTS igraci (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ime TEXT,
    prezime TEXT,
    datumRodjenja TEXT,
    pozicija TEXT,
    jacaNoga TEXT,
    visina INTEGER,
    tezina REAL,
    brojGolova INTEGER,
    brojAsistencija INTEGER,
    slika TEXT
)
");

?>