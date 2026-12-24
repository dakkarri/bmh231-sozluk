// BMH231 Final Projesi - betik.js
// Kavram sozlugu sayfasinin JavaScript kodu bu dosyada.
// Sayfa acilinca kavramlar.json okunur, kartlar JavaScript ile ekrana basilir.

// Butun kavramlar burada tutulur (JSON dosyasindan gelir).
let tumKavramlar = [];
// Secili hafta: 0 = "Tumu", digerleri hafta numarasi.
let seciliHafta = 0;

// kavramlar.json dosyasini okur ve kartlari ekrana basar.
async function kavramlariYukle() {
  const kapsayici = document.querySelector(".kart-listesi");

  // Yukleniyor mesaji: veri gelene kadar kullanici bos sayfa gormesin.
  kapsayici.innerHTML = "";
  const yukleniyor = document.createElement("p");
  yukleniyor.className = "durum";
  yukleniyor.textContent = "Kavramlar yükleniyor…";
  kapsayici.appendChild(yukleniyor);

  try {
    const cevap = await fetch("kavramlar.json");
    // fetch, 404 gibi hatalarda da cevap dondurur; bu yuzden ok kontrolu gerekir.
    if (!cevap.ok) {
      throw new Error("Dosya bulunamadi: " + cevap.status);
    }
    tumKavramlar = await cevap.json();
    kartlariCiz(tumKavramlar);
  } catch (hata) {
    // Hata durumu: kullaniciya anlasilir bir mesaj gosterilir.
    kapsayici.innerHTML = "";
    const mesaj = document.createElement("p");
    mesaj.className = "durum";
    mesaj.textContent = "Kavramlar yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.";
    kapsayici.appendChild(mesaj);
    console.error("kavramlar.json okunamadi:", hata);
  }
}

// Verilen listeyi kart olarak ekrana basar.
function kartlariCiz(liste) {
  const kapsayici = document.querySelector(".kart-listesi");
  kapsayici.innerHTML = "";

  // Liste bossa bilgi mesaji basilir.
  if (liste.length === 0) {
    const bos = document.createElement("p");
    bos.className = "durum";
    bos.textContent = "Aramanıza uygun kavram bulunamadı.";
    kapsayici.appendChild(bos);
    return;
  }

  liste.forEach(function (kavram) {
    const kart = document.createElement("article");
    kart.className = "kart";

    // Baslik: terim + Ingilizce karsiligi
    const baslik = document.createElement("h2");
    baslik.textContent = kavram.terim + " ";
    if (kavram.ingilizce) {
      const ingilizce = document.createElement("span");
      ingilizce.className = "ingilizce";
      ingilizce.textContent = kavram.ingilizce;
      baslik.appendChild(ingilizce);
    }

    // Hafta etiketi
    const etiket = document.createElement("p");
    etiket.className = "etiket";
    etiket.textContent = "Hafta " + kavram.hafta;

    // Tanim
    const tanim = document.createElement("p");
    tanim.textContent = kavram.tanim || "Tanım eklenmedi.";

    // Ornek
    const ornek = document.createElement("p");
    ornek.className = "ornek";
    const ornekBasligi = document.createElement("strong");
    ornekBasligi.textContent = "Örnek: ";
    ornek.appendChild(ornekBasligi);
    ornek.appendChild(document.createTextNode(kavram.ornek || "-"));

    // textContent kullanildi: JSON icindeki metin HTML olarak calismaz.
    kart.append(baslik, etiket, tanim, ornek);
    kapsayici.appendChild(kart);
  });
}

// Arama kutusundaki metne ve secili haftaya gore listeyi suzer.
function aramaUygula() {
  const kutu = document.getElementById("kavram-arama");
  // Turkce kucuk harf: "I" harfi "i" olur, boylece arama buyuk-kucuk harfe duyarli olmaz.
  const metin = kutu.value.trim().toLocaleLowerCase("tr");

  const sonuc = tumKavramlar.filter(function (kavram) {
    const haftaUygun = seciliHafta === 0 || kavram.hafta === seciliHafta;
    const icerik = (kavram.terim + " " + kavram.tanim).toLocaleLowerCase("tr");
    const metinUygun = metin === "" || icerik.includes(metin);
    return haftaUygun && metinUygun;
  });

  kartlariCiz(sonuc);
}

// Hafta dugmelerine tiklanma olaylarini baglar.
function haftaSuzgeciKur() {
  const dugmeler = document.querySelectorAll(".hafta-dugmesi");
  dugmeler.forEach(function (dugme) {
    dugme.addEventListener("click", function () {
      // Tiklanan dugmenin haftasini bul: "Tumu" -> 0, "Hafta 6" -> 6
      const yazi = dugme.textContent.trim();
      seciliHafta = yazi === "Tümü" ? 0 : parseInt(yazi.replace(/\D/g, ""), 10);

      // Secili gorunumu guncelle (CSS .secili sinifini kullaniyor).
      dugmeler.forEach(function (diger) {
        const seciliMi = diger === dugme;
        diger.classList.toggle("secili", seciliMi);
        diger.setAttribute("aria-pressed", seciliMi ? "true" : "false");
      });

      aramaUygula();
    });
  });
}

// Ek ozellik: "Rastgele kavram" dugmesi.
// Gorunen kartlardan birini secer, sayfayi oraya kaydirir ve kisa sure cerceveyle isaretler.
function ekOzellik() {
  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = "hafta-dugmesi";
  dugme.textContent = "Rastgele kavram";
  document.querySelector(".hafta-dugmeleri").appendChild(dugme);

  dugme.addEventListener("click", function () {
    const kartlar = document.querySelectorAll(".kart-listesi .kart");
    if (kartlar.length === 0) {
      return;
    }
    const secilen = kartlar[Math.floor(Math.random() * kartlar.length)];
    secilen.scrollIntoView({ behavior: "smooth", block: "center" });
    secilen.style.outline = "3px solid #1d4ed8";
    // 1.5 saniye sonra isareti kaldir.
    setTimeout(function () {
      secilen.style.outline = "";
    }, 1500);
  });
}

// Sayfa hazir olunca her seyi baslat.
document.addEventListener("DOMContentLoaded", function () {
  haftaSuzgeciKur();
  ekOzellik();
  document.getElementById("kavram-arama").addEventListener("input", aramaUygula);
  kavramlariYukle();
});
