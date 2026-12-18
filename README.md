# Sinan Arslan Otomotiv kurumsal site

sinanarslanotomotiv.com için iki dilli (Türkçe ve İngilizce) statik site. Derleme adımı yoktur; dosyalar olduğu gibi yayınlanır.

## Dosyalar

- `content.json`: tüm metinler, marka listeleri, görsel ve ikon seçimleri
- `index.html`, `en/index.html`: `content.json` dosyasından üretilen Türkçe ve İngilizce sayfalar
- `assets/template.js`: sayfa şablonu
- `yonetim/`: yönetim paneli
- `assets/uploads/`: panelden yüklenen görseller
- `tools/build.js`: sayfaları komut satırından yeniden üretir
- `assets/site.css`: stiller
- `assets/site.js`: slider ve açılır marka kategorileri
- `assets/logo-v2.png`, `assets/favicon-32.png`, `assets/favicon-192.png`, `assets/apple-touch-icon.png`: logo ve sekme simgeleri
- `assets/mark-white.png`: slaytlardaki süs, `assets/og-v2.png`: paylaşım görseli
- `robots.txt`, `sitemap.xml`: arama motorları için
- `.nojekyll`: GitHub Pages'in dosyaları işlemeden yayınlaması için

Metinler, görseller ve ikonlar `content.json` dosyasında durur; `index.html` ve `en/index.html` bu dosyadan `assets/template.js` ile üretilir. Sayfaları elle düzenlemeyin.

## Yönetim paneli

Adres: `/yonetim/`. Panel `content.json` dosyasını düzenler, iki sayfayı yeniden üretir ve hepsini tek kayıt olarak repoya gönderir. Sunucu yoktur.

Giriş için GitHub'da bu repoya özel bir erişim anahtarı (fine-grained personal access token) gerekir:

1. https://github.com/settings/personal-access-tokens/new adresini açın.
2. "Repository access" altında "Only select repositories" seçip bu repoyu işaretleyin.
3. "Permissions" altında "Contents" iznini "Read and write" yapın.
4. Anahtarı oluşturup panelin giriş ekranına yapıştırın.

Anahtar yalnızca tarayıcıda saklanır ve yalnızca `api.github.com` adresine gönderilir. Anahtarı kimseyle paylaşmayın; kaybolursa GitHub'dan silip yenisini oluşturun.

Panelin bağlandığı repo ve dallar `yonetim/config.js` içindedir.

İçeriği elle değiştirdiyseniz sayfaları yeniden üretmek için: `node tools/build.js`

## Yayın

GitHub Pages, `gh-pages` dalının kökünden yayınlar. Değişiklikler iki dala birlikte gönderilir:

```
git push origin main main:gh-pages
```

Yayın adresi (alan adı bağlanana kadar): https://turgutsyilmaz-hub.github.io/sinanarslanotomotiv/

Alan adı bağlanırken repo köküne içinde yalnızca `www.sinanarslanotomotiv.com` yazan bir `CNAME` dosyası eklenir ve DNS kayıtları açılır:

| Tür | Ad | Değer |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | turgutsyilmaz-hub.github.io |

