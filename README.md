# Sinan Arslan Otomotiv kurumsal site

sinanarslanotomotiv.com için tek sayfalık statik site. Derleme adımı yoktur; dosyalar olduğu gibi yayınlanır.

## Dosyalar

- `index.html`: sayfanın tamamı
- `assets/site.css`: stiller
- `assets/favicon.svg`: sekme simgesi
- `robots.txt`, `sitemap.xml`: arama motorları için
- `.nojekyll`: GitHub Pages'in dosyaları işlemeden yayınlaması için

## Yayın

GitHub Pages, `main` dalının kökünden yayınlar. `main` dalına gönderilen her değişiklik siteyi günceller.

Alan adı bağlanırken repo köküne içinde yalnızca `www.sinanarslanotomotiv.com` yazan bir `CNAME` dosyası eklenir ve DNS kayıtları açılır:

| Tür | Ad | Değer |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | turgutsyilmaz-hub.github.io |

## İletişim bilgilerini ekleme

`index.html` içinde `İLETİŞİM` yorumunu bulun. Yorumdaki satırları açıp gerçek bilgileri yazın, "kısa süre içinde" satırını silin.
