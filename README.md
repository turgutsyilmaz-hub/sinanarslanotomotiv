# Sinan Arslan Otomotiv kurumsal site

sinanarslanotomotiv.com için iki dilli (Türkçe ve İngilizce) statik site. Derleme adımı yoktur; dosyalar olduğu gibi yayınlanır.

## Dosyalar

- `index.html`: Türkçe sayfa
- `en/index.html`: İngilizce sayfa
- `assets/site.css`: stiller
- `assets/site.js`: slider ve açılır marka kategorileri
- `assets/logo.png`, `assets/favicon-32.png`, `assets/favicon-192.png`, `assets/apple-touch-icon.png`: logo ve sekme simgeleri
- `assets/mark-white.png`: slaytlardaki süs, `assets/og.png`: paylaşım görseli
- `robots.txt`, `sitemap.xml`: arama motorları için
- `.nojekyll`: GitHub Pages'in dosyaları işlemeden yayınlaması için

Bir metni değiştirirken iki dildeki sayfayı da güncelleyin.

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

## İletişim bilgilerini ekleme

İki sayfada da `İLETİŞİM / CONTACT` yorumunu bulun. Yorumdaki satırları açıp gerçek bilgileri yazın, "kısa süre içinde" satırını silin.
