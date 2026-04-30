# ISP-WiFi Afet Doluluk Sistemi — Demo Arayüz Spesifikasyonu

## Genel Bakış

Deprem sonrası ISP'lerden talep edilen WiFi modem verisiyle bina bazında tahmini kişi sayısını gösteren tek sayfalık web arayüzü. 15–20 saniyelik tanıtım videosu için tasarlanmıştır.

**Senaryo:** 6 Şubat 2023 Kahramanmaraş depremi gerçekleşmiş, sistem ISP'lerden snapshot talep etmiş, veri akmaya başlamıştır.

**Düzen:** Sol panel (veri akışı) + sağ panel (harita). Koyu tema.

---

## Üst Bar

Sayfanın en üstünde dar bir bilgi barı:

- **Sol:** Yanıp sönen kırmızı nokta + "DEPREM — M7.8 Pazarcık, Kahramanmaraş" yazısı (kırmızı ton)
- **Sağ:** "snapshot talebi: 06.02.2023 04:17:41" (monospace, gri ton)

---

## Sol Panel — ISP Veri Akışı (genişlik ~260px)

### ISP Kartları (3 adet)

Her ISP için bir kart. Kartın sol kenarında ISP'ye ait renkte dikey çizgi (Türk Telekom: yeşil, Superonline: mavi, Vodafone Net: kırmızı).

Her kartta şu bilgiler:

- **ISP adı** (kartın rengiyle)
- **Durum etiketi:** Veri gelirken "aktarılıyor" (sarı, yanıp sönen), tamamlandığında "tamamlandı" (yeşil)
- **Aktarılan modem:** `mevcut / toplam` formatında (örn: "287.193 / 412.847")
- **İşlenen bina:** `mevcut / toplam` formatında (örn: "5 / 9")
- **Progress bar:** Yüzdelik ilerleme çubuğu, ISP renginde

ISP verileri (demo için sabit):

| ISP | Renk | Toplam Modem | Bina Sayısı |
|-----|------|-------------|-------------|
| Türk Telekom | Yeşil (#22c55e) | 412.847 | 9 |
| Superonline | Mavi (#3b82f6) | 287.193 | 6 |
| Vodafone Net | Kırmızı (#ef4444) | 147.251 | 5 |

### Toplam Özet Bölümü

ISP kartlarının altında, üst çizgiyle ayrılmış:

- **İşlenen bina:** `mevcut / 20` (tüm ISP'lerin toplamı)
- **Tespit edilen kişi:** Yeşil renkli, büyüyen sayı (tüm binaların telefon toplamı)
- **Genel progress bar:** Yeşil tonunda

### Renk Skalası Lejantı

Panelin en altında:

- Yeşil daire: 1 – 9 kişi
- Mavi daire: 10 – 24 kişi
- Turuncu daire: 25 – 49 kişi
- Kırmızı daire: 50+ kişi

---

## Sağ Panel — Harita

### Harita Özellikleri

- **Tür:** Gerçek sokak haritası (OpenStreetMap veya benzeri), koyu/dark tema
- **Merkez:** Kahramanmaraş il merkezi (37.5845, 36.9375)
- **Zoom:** Binaların görülebileceği seviye (~15)
- **Kontroller:** Sağ altta zoom in/out butonları

### Bina İşaretçileri

Her bina haritada yuvarlak bir işaretçi ile gösterilir:

- **İçerik:** Tahmini kişi sayısı (telefon sayısı)
- **Renk:** Kişi sayısına göre skala (yeşil → mavi → turuncu → kırmızı)
- **Boyut:** Kişi sayısı arttıkça daire büyür (min ~26px, max ~42px)
- **Görünüm:** Hafif glow/shadow efekti, beyaz yarı-saydam kenarlık
- **Animasyon:** Haritaya eklenirken scale 0'dan 1'e pop-in animasyonu

### Bina Tıklama Popup'ı

Bir işaretçiye tıklandığında haritanın alt kısmında şeffaf koyu bir bilgi kartı açılır:

- **Adres** (örn: "Dulkadiroğlu Mah. Atatürk Cad. No:14")
- **Daire sayısı** (örn: "24 daire")
- **Tahmini kişi sayısı:** Büyük font, renk skalasına uygun (örn: kırmızı "47")
- **Kapatma butonu (✕)**

---

## Animasyon Akışı

Demo açıldığında otomatik başlayan bir animasyon:

1. Sayfa yüklenir, harita görünür, sol panel boş durumda
2. ISP'lerden sırayla veri gelmeye başlar (her ~400ms'de bir bina işlenir)
3. Her bina işlendiğinde:
   - İlgili ISP kartındaki modem ve bina sayıları güncellenir
   - Progress bar ilerler
   - Haritaya yeni bir işaretçi pop-in animasyonuyla eklenir
   - Toplam kişi sayısı artar
4. Bir ISP'nin tüm binaları tamamlandığında etiketi "tamamlandı"ya döner
5. Tüm 20 bina işlendiğinde tüm ISP'ler "tamamlandı" olur

Sıralama: Önce Türk Telekom'un 9 binası, sonra Superonline'ın 6 binası, sonra Vodafone Net'in 5 binası.

---

## Bina Veri Seti (20 bina)

| # | Enlem | Boylam | Adres | Telefon | Daire |
|---|-------|--------|-------|---------|-------|
| 1 | 37.5855 | 36.9375 | Dulkadiroğlu Mah. Atatürk Cad. No:14 | 47 | 24 |
| 2 | 37.5838 | 36.9352 | Yeni Mah. Vatan Sok. No:8 | 83 | 48 |
| 3 | 37.5870 | 36.9340 | Fatih Mah. İnönü Cad. No:22 | 31 | 16 |
| 4 | 37.5825 | 36.9390 | Şazibey Mah. Çevre Yolu No:5 | 67 | 36 |
| 5 | 37.5862 | 36.9410 | Hacıhasan Mah. Park Sok. No:3 | 12 | 8 |
| 6 | 37.5845 | 36.9325 | Kurtuluş Mah. Hastane Cad. No:11 | 54 | 32 |
| 7 | 37.5818 | 36.9365 | Kıbrıs Mah. Lise Sok. No:7 | 19 | 12 |
| 8 | 37.5875 | 36.9385 | Barbaros Mah. Sanayi Cad. No:30 | 5 | 4 |
| 9 | 37.5830 | 36.9415 | Onikişubat Mah. Yıldız Sok. No:15 | 38 | 20 |
| 10 | 37.5852 | 36.9430 | İsmetpaşa Mah. Cumhuriyet Cad. No:9 | 71 | 40 |
| 11 | 37.5810 | 36.9340 | Fevzipaşa Mah. Eski Cad. No:2 | 28 | 16 |
| 12 | 37.5868 | 36.9355 | Yörükselim Mah. Pınar Sok. No:18 | 15 | 10 |
| 13 | 37.5842 | 36.9400 | Dumlupınar Mah. Gazi Cad. No:25 | 42 | 24 |
| 14 | 37.5820 | 36.9420 | Necip Fazıl Mah. Zambak Sok. No:6 | 9 | 6 |
| 15 | 37.5858 | 36.9310 | Kanuni Mah. Selçuklu Cad. No:33 | 22 | 14 |
| 16 | 37.5835 | 36.9445 | Güneş Mah. Bahar Sok. No:12 | 56 | 30 |
| 17 | 37.5878 | 36.9425 | Bağlar Mah. Üzüm Cad. No:4 | 8 | 6 |
| 18 | 37.5848 | 36.9370 | Sakarya Mah. Zafer Sok. No:20 | 35 | 18 |
| 19 | 37.5815 | 36.9385 | Alparslan Mah. Mevlana Cad. No:16 | 63 | 36 |
| 20 | 37.5865 | 36.9395 | Mehmetçik Mah. Barış Sok. No:1 | 25 | 14 |

**Toplam tespit edilen kişi: 730**

---

## Renk ve Tema

- **Arka plan:** Çok koyu lacivert (#0a0f1a)
- **Panel arka plan:** Biraz daha açık koyu (#0d1320)
- **Kart arka plan:** Koyu gri (#111827)
- **Kenarlık/ayırıcı:** #1e293b
- **Ana metin:** Açık gri (#e2e8f0)
- **İkincil metin:** Gri (#64748b / #94a3b8)
- **Etiket/başlık:** Koyu gri (#475569), uppercase, küçük font
- **Sayılar:** Monospace font
- **Harita:** Dark theme tile (CartoDB Dark Matter veya benzeri)

---

## Önemli Notlar

- Sistemde MAC adresi, IP adresi gibi kişisel veri bulunmaz — ISP'den yalnızca adres ve o adresteki telefon sayısı gelir.
- Deprem öncesinde veri çekilmez; sadece deprem sonrası talep üzerine snapshot alınır.
- Hangi binanın yıkıldığı bilgisi bu sistemin kapsamında değildir.
- Demo tamamen sahte (mock) veriyle çalışır, gerçek ISP bağlantısı yoktur.
