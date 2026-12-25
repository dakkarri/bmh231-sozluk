// BMH231 Final Projesi - betik.js
// Kavram sozlugu sayfasinin JavaScript kodu bu dosyada.
// Sayfa acilinca kavramlar.json okunur, kartlar JavaScript ile ekrana basilir.

// Butun kavramlar burada tutulur (JSON dosyasindan gelir).
let tumKavramlar = [];
// Secili hafta: 0 = "Tumu", digerleri hafta numarasi.
let seciliHafta = 0;
// Listenin ustundeki "N kavram gosteriliyor" satiri (betik.js olusturuyor).
let sayacElemani = null;

// Listenin ustune sayac satirini ekler.
// Eleman burada olusturuldugu icin index.html'e yeni bir etiket eklemek gerekmiyor.
function sayaciKur() {
  const liste = document.querySelector(".kart-listesi");
  sayacElemani = document.createElement("p");
  sayacElemani.className = "sayac";
  // Veri gelene kadar satir gorunmesin.
  sayacElemani.hidden = true;
  liste.parentNode.insertBefore(sayacElemani, liste);
}

// Sayaci ekranda kac kavram oldugunu yazacak sekilde gunceller.
function sayaciGuncelle(adet) {
  if (!sayacElemani) {
    return;
  }
  sayacElemani.hidden = false;
  sayacElemani.textContent = adet + " kavram gösteriliyor";
}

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

  // Sayac her cizimde yenilenir: ilk yuklemede, aramada ve hafta suzgecinde.
  sayaciGuncelle(liste.length);

  // Liste bossa bilgi mesaji basilir.
  if (liste.length === 0) {
    const bos = document.createElement("p");
    bos.className = "durum";
    bos.textContent = "Aramanıza uygun kavram yok.";
    kapsayici.appendChild(bos);
    return;
  }

  liste.forEach(function (kavram) {
    const kart = document.createElement("article");
    kart.className = "kart";
    // Kartin hangi kavrama ait oldugu data ozniteliginde tutulur (ek ozellik icin).
    kart.dataset.terim = kavram.terim;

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

// Verilen terimin kartini bulur, ekranin ortasina kaydirir ve kisa sure cerceveyle isaretler.
function kartiIsaretle(terim) {
  const kartlar = document.querySelectorAll(".kart-listesi .kart");
  kartlar.forEach(function (kart) {
    if (kart.dataset.terim !== terim) {
      return;
    }
    kart.scrollIntoView({ behavior: "smooth", block: "center" });
    kart.style.outline = "3px solid #1d4ed8";
    // 1.5 saniye sonra isareti kaldir.
    setTimeout(function () {
      kart.style.outline = "";
    }, 1500);
  });
}

// Ek ozellik (D): "Rastgele kavram" dugmesi.
// Dugme gorunen kartlardan birini secer ve terimini yazar; terime tiklaninca
// o kavramin karti ekranin ortasina gelir ve cerceveyle isaretlenir.
function ekOzellik() {
  const haftaKutusu = document.querySelector(".hafta-dugmeleri");

  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = "hafta-dugmesi";
  dugme.textContent = "Rastgele kavram";
  haftaKutusu.appendChild(dugme);

  // Secilen terimin yazildigi satir: hafta dugmelerinin altinda kendi satirinda durur.
  // Ilk tiklamaya kadar gizli; CSS dosyasina dokunmadan satir ici stil ile ayarlaniyor.
  const soru = document.createElement("p");
  soru.className = "rastgele-soru";
  soru.hidden = true;
  soru.style.flexBasis = "100%";
  soru.style.margin = "0";
  haftaKutusu.parentNode.insertBefore(soru, haftaKutusu.nextSibling);

  let secilenTerim = "";

  dugme.addEventListener("click", function () {
    const kartlar = document.querySelectorAll(".kart-listesi .kart");
    soru.hidden = false;
    if (kartlar.length === 0) {
      secilenTerim = "";
      soru.textContent = "Gösterilecek kavram yok.";
      return;
    }

    const kart = kartlar[Math.floor(Math.random() * kartlar.length)];
    secilenTerim = kart.dataset.terim;

    // Terim tiklanabilir bir dugme olarak yazilir.
    // CSS dosyasina dokunmamak icin link gorunumu satir ici stil ile veriliyor.
    soru.textContent = "Rastgele kavram: ";
    const terimDugmesi = document.createElement("button");
    terimDugmesi.type = "button";
    terimDugmesi.className = "rastgele-terim";
    terimDugmesi.style.cssText = "border:0;background:none;padding:0;font:inherit;color:#1d4ed8;text-decoration:underline;cursor:pointer;";
    terimDugmesi.textContent = secilenTerim;
    terimDugmesi.addEventListener("click", function () {
      kartiIsaretle(secilenTerim);
    });
    soru.appendChild(terimDugmesi);
    soru.appendChild(document.createTextNode(" (tanımı için tıkla)"));
  });
}

// Sayfa hazir olunca her seyi baslat.
document.addEventListener("DOMContentLoaded", function () {
  sayaciKur();
  haftaSuzgeciKur();
  ekOzellik();
  document.getElementById("kavram-arama").addEventListener("input", aramaUygula);
  kavramlariYukle();
});
