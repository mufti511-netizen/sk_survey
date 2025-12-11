/* ===========================
   SETUP MAPS + MARKER CUSTOM
   =========================== */

// Custom marker hijau TNI
const greenIcon = L.icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
    iconSize: [38, 38],
    iconAnchor: [19, 38],
});

// Default koordinat awal
const startLat = -6.200;
const startLng = 106.816;

// Map utama
const mapMain = L.map("mapMain").setView([startLat, startLng], 13);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(mapMain);
let mainMarker = L.marker([startLat, startLng], { icon: greenIcon }).addTo(mapMain);

// Mini Map
const mapMini = L.map("mapMini", { zoomControl: false }).setView([startLat, startLng], 13);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(mapMini);
let miniMarker = L.marker([startLat, startLng], { icon: greenIcon }).addTo(mapMini);


/* Klik peta → auto isi koordinat */
mapMain.on("click", function (e) {
    const lat = e.latlng.lat.toFixed(6);
    const lng = e.latlng.lng.toFixed(6);

    document.getElementById("lat").value = lat;
    document.getElementById("lng").value = lng;

    mainMarker.setLatLng(e.latlng);
    miniMarker.setLatLng(e.latlng);
    mapMini.setView(e.latlng, 13);
});


/* ===========================
   HITUNG LUAS OTOMATIS
   =========================== */
function hitungLuas() {
    const p = Number(document.getElementById("panjang").value);
    const l = Number(document.getElementById("lebar").value);
    const luas = p * l;

    document.getElementById("luasResult").innerText = isNaN(luas) ? 0 : luas;

    const ok = luas >= 900;
    document.getElementById("chk_luas").innerText = ok ? "✔️" : "❌";

    return ok ? 1 : 0;
}

document.getElementById("panjang").addEventListener("input", hitungLuas);
document.getElementById("lebar").addEventListener("input", hitungLuas);


/* ===========================
   PENILAIAN TEKNIS
   =========================== */
function cekNilai(idInput, idIcon, batas) {
    const val = Number(document.getElementById(idInput).value);
    const hasil = val >= batas;

    document.getElementById(idIcon).innerText = hasil ? "✔️" : "❌";
    return hasil ? 1 : 0;
}

["sutet", "sungai", "muka"].forEach(id => {
    document.getElementById(id).addEventListener("input", hitungPersentase);
});


/* ===========================
   HITUNG PERSENTASE + REMARK
   =========================== */
function hitungPersentase() {
    let skor = 0;
    let total = 4; // 4 indikator teknis termasuk luas

    skor += hitungLuas();
    skor += cekNilai("sutet", "chk_sutet", 50);
    skor += cekNilai("sungai", "chk_sungai", 30);
    skor += cekNilai("muka", "chk_muka", 30);

    const persen = Math.round((skor / total) * 100);
    document.getElementById("percent").innerText = persen + "%";

    // Remark
    let remark = "";
    if (persen === 100) remark = "LAYAK";
    else if (persen >= 60) remark = "LAYAK DENGAN CATATAN";
    else remark = "TIDAK LAYAK";

    document.getElementById("remark").innerText = remark;

    return { persen, remark };
}


/* ===========================
   KIRIM DATA → JSON
   =========================== */
function kirimData() {

    const hasil = hitungPersentase();

    const data = {
        lokasi: {
            lat: document.getElementById("lat").value,
            lng: document.getElementById("lng").value
        },
        dimensi: {
            panjang: document.getElementById("panjang").value,
            lebar: document.getElementById("lebar").value,
            luas: document.getElementById("luasResult").innerText
        },
        teknis: {
            sutet: document.getElementById("sutet").value,
            sungai: document.getElementById("sungai").value,
            muka: document.getElementById("muka").value
        },
        administratif: {
            statusLahan: document.getElementById("statusLahan").value,
            fotoKiri: document.getElementById("fotoKiri").value,
            fotoKanan: document.getElementById("fotoKanan").value,
            fotoDepan: document.getElementById("fotoDepan").value,
            fotoBelakang: document.getElementById("fotoBelakang").value,
        },
        hasil: hasil
    };

    const jsonStr = JSON.stringify(data, null, 2);

    /* ===============================
       1) Tampilkan POPUP modal JSON
       =============================== */
    alert("Data berhasil dibuat!\n\n" + jsonStr);

    /* ===============================
       2) Kirim ke console debug
       =============================== */
    console.log("DATA TERKIRIM:", data);

    /* ===============================
       3) Kirim ke halaman result.html
       =============================== */
    localStorage.setItem("surveyJSON", jsonStr);
    window.location.href = "result.html";
}
