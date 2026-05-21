var igraci = [];

var btnDodajIgraca = document.getElementById("btnDodajIgraca");
var btnPrikaziIgrace = document.getElementById("btnPrikaziIgrace");
var btnPrimeni = document.getElementById("btnPrimeni");
var btnSacuvajIzmene = document.getElementById("btnSacuvajIzmene");

var formaSekcija = document.getElementById("formaSekcija");
var igraciSekcija = document.getElementById("igraciSekcija");

var playerForm = document.getElementById("playerForm");
var editForm = document.getElementById("editForm");

var filterPozicija = document.getElementById("filterPozicija");
var filterNoga = document.getElementById("filterNoga");
var sortiranje = document.getElementById("sortiranje");

var playersContainer = document.getElementById("playersContainer");
var brojIgraca = document.getElementById("brojIgraca");

var modalUredi = new bootstrap.Modal(document.getElementById("modalUredi"));

btnDodajIgraca.addEventListener("click", prikaziFormu);
btnPrikaziIgrace.addEventListener("click", prikaziIgrace);
btnPrimeni.addEventListener("click", prikaziIgrace);
playerForm.addEventListener("submit", dodajIgraca);
btnSacuvajIzmene.addEventListener("click", sacuvajIzmene);

function prikaziFormu() {
  formaSekcija.classList.remove("d-none");
  igraciSekcija.classList.add("d-none");
}

function dodajIgraca(e) {
  e.preventDefault();

  var ime = document.getElementById("ime").value.trim();
  var prezime = document.getElementById("prezime").value.trim();
  var datumRodjenja = document.getElementById("datumRodjenja").value;
  var pozicija = document.getElementById("pozicija").value;
  var jacaNoga = document.getElementById("jacaNoga").value;
  var visina = parseInt(document.getElementById("visina").value);
  var tezina = parseFloat(document.getElementById("tezina").value);
  var brojGolova = parseInt(document.getElementById("brojGolova").value) || 0;
  var brojAsistencija = parseInt(document.getElementById("brojAsistencija").value) || 0;

  if (
    ime == "" ||
    prezime == "" ||
    datumRodjenja == "" ||
    pozicija == "" ||
    jacaNoga == "" ||
    isNaN(visina) ||
    isNaN(tezina) ||
    visina <= 0 ||
    tezina <= 0
  ) {
    alert("Unesi ispravne podatke.");
    return;
  }

  var podaci = new FormData(playerForm);

  var zahtev = new XMLHttpRequest();

  zahtev.open("POST", "php/dodaj_igraca.php", true);

  zahtev.onload = function () {
    alert(zahtev.responseText);

    playerForm.reset();

    prikaziIgrace();
  };

  zahtev.send(podaci);
}

function prikaziIgrace() {
  formaSekcija.classList.add("d-none");
  igraciSekcija.classList.remove("d-none");

  var zahtev = new XMLHttpRequest();

  zahtev.open("GET", "php/prikazi_igraca.php", true);

  zahtev.onload = function () {
    if (zahtev.status === 200) {
      igraci = JSON.parse(zahtev.responseText);
      prikaziKarticeIgraca();
    } else {
      alert("Greška pri učitavanju igrača: " + zahtev.responseText);
    }
  };

  zahtev.onerror = function () {
    alert("Ne može se uspostaviti veza sa serverom.");
  };

  zahtev.send();
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function prikaziKarticeIgraca() {
  var pozicijaFilt = filterPozicija.value;
  var nogaFilt = filterNoga.value;
  var sortType = sortiranje.value;

  var filtrirani = igraci.filter(function (igrac) {
    var poziPas = pozicijaFilt === "Sve" || igrac.pozicija === pozicijaFilt;
    var nogaPas = nogaFilt === "Sve" || igrac.jacaNoga === nogaFilt;
    return poziPas && nogaPas;
  });

  if (sortType === "a-z") {
    filtrirani.sort(function (a, b) {
      return (a.prezime + a.ime).localeCompare(b.prezime + b.ime);
    });
  } else if (sortType === "z-a") {
    filtrirani.sort(function (a, b) {
      return (b.prezime + b.ime).localeCompare(a.prezime + a.ime);
    });
  } else if (sortType === "golovi") {
    filtrirani.sort(function (a, b) {
      return parseInt(b.brojGolova) - parseInt(a.brojGolova);
    });
  } else if (sortType === "asistencije") {
    filtrirani.sort(function (a, b) {
      return parseInt(b.brojAsistencija) - parseInt(a.brojAsistencija);
    });
  }

  playersContainer.innerHTML = "";

  filtrirani.forEach(function (igrac) {
    var kartica = document.createElement("div");
    kartica.className = "col-12 col-md-6 col-lg-4";

    var pozicijaKlasa = "pozicija-" + igrac.pozicija.toLowerCase();

    var slikaHTML = igrac.slika
      ? '<img src="uploads/' + encodeURIComponent(igrac.slika) + '" class="card-img-top slika-igraca" alt="' + escapeHTML(igrac.ime) + '" />'
      : '<div class="card-img-top slika-igraca bg-secondary d-flex align-items-center justify-content-center"><span class="text-white">Nema slike</span></div>';

    kartica.innerHTML = `
      <div class="card player-card rounded-4 ${pozicijaKlasa}">
        <div class="card-top-line line-${igrac.pozicija.toLowerCase()}"></div>
        ${slikaHTML}
        <div class="card-body">
          <h5 class="card-title">${escapeHTML(igrac.ime)} ${escapeHTML(igrac.prezime)}</h5>
          
          <div class="info-line">
            <strong>Pozicija:</strong> ${escapeHTML(igrac.pozicija)}
          </div>
          
          <div class="info-line">
            <strong>Jača noga:</strong> ${escapeHTML(igrac.jacaNoga)}
          </div>
          
          <div class="info-line">
            <strong>Datum rođenja:</strong> ${escapeHTML(igrac.datumRodjenja)}
          </div>
          
          <div class="info-line">
            <strong>Visina:</strong> ${igrac.visina} cm
          </div>
          
          <div class="info-line">
            <strong>Težina:</strong> ${igrac.tezina} kg
          </div>
          
          <div class="info-line">
            <strong>Golovi:</strong> <span class="badge bg-success">${igrac.brojGolova}</span>
          </div>
          
          <div class="info-line">
            <strong>Asistencije:</strong> <span class="badge bg-info">${igrac.brojAsistencija}</span>
          </div>
          
          <div class="d-flex gap-2 mt-3">
            <button class="btn btn-sm btn-warning flex-grow-1" onclick="prikaziEditModal(${igrac.id})">
              Uredi
            </button>
            <button class="btn btn-sm btn-danger flex-grow-1" onclick="obrisiIgraca(${igrac.id})">
              Obriši
            </button>
          </div>
        </div>
      </div>
    `;

    playersContainer.appendChild(kartica);
  });

  brojIgraca.textContent = filtrirani.length + " igrača";
}

function prikaziEditModal(id) {
  var igrac = igraci.find(function (i) {
    return i.id == id;
  });

  if (igrac) {
    document.getElementById("editId").value = igrac.id;
    document.getElementById("editIme").value = igrac.ime;
    document.getElementById("editPrezime").value = igrac.prezime;
    document.getElementById("editDatumRodjenja").value = igrac.datumRodjenja;
    document.getElementById("editPozicija").value = igrac.pozicija;
    document.getElementById("editJacaNoga").value = igrac.jacaNoga;
    document.getElementById("editVisina").value = igrac.visina;
    document.getElementById("editTezina").value = igrac.tezina;
    document.getElementById("editBrojGolova").value = igrac.brojGolova;
    document.getElementById("editBrojAsistencija").value = igrac.brojAsistencija;

    modalUredi.show();
  }
}

function sacuvajIzmene() {
  var id = document.getElementById("editId").value;
  var ime = document.getElementById("editIme").value.trim();
  var prezime = document.getElementById("editPrezime").value.trim();
  var datumRodjenja = document.getElementById("editDatumRodjenja").value;
  var pozicija = document.getElementById("editPozicija").value;
  var jacaNoga = document.getElementById("editJacaNoga").value;
  var visina = parseInt(document.getElementById("editVisina").value);
  var tezina = parseFloat(document.getElementById("editTezina").value);
  var brojGolova = parseInt(document.getElementById("editBrojGolova").value);
  var brojAsistencija = parseInt(document.getElementById("editBrojAsistencija").value);

  if (
    ime == "" ||
    prezime == "" ||
    datumRodjenja == "" ||
    pozicija == "" ||
    jacaNoga == "" ||
    isNaN(visina) ||
    isNaN(tezina) ||
    visina <= 0 ||
    tezina <= 0
  ) {
    alert("Unesi ispravne podatke.");
    return;
  }

  var podaci = new FormData(editForm);

  var zahtev = new XMLHttpRequest();

  zahtev.open("POST", "php/uredi_igraca.php", true);

  zahtev.onload = function () {
    alert(zahtev.responseText);
    modalUredi.hide();
    prikaziIgrace();
  };

  zahtev.send(podaci);
}

function obrisiIgraca(id) {
  if (confirm("Da li si siguran da želiš da obrišeš ovog igrača?")) {
    var podaci = new FormData();
    podaci.append("id", id);

    var zahtev = new XMLHttpRequest();

    zahtev.open("POST", "php/obrisi_igraca.php", true);

    zahtev.onload = function () {
      alert(zahtev.responseText);
      prikaziIgrace();
    };

    zahtev.send(podaci);
  }
}
