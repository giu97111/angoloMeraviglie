# L'Angolo delle Meraviglie — Sito Vetrina

Sito vetrina single-page con navigazione a tab.

## Struttura

- **index.html** — Pagina principale
- **styles.css** — Stili
- **script.js** — Navigazione tab, menu mobile, scroll-to-top
- **favicon.svg** — Favicon
- **robots.txt** — Per i motori di ricerca
- **sitemap.xml** — Sitemap SEO
- **assets/** — Immagini (brochure.png, store.png)

## Cosa aggiornare

1. **Contatti** (sezione Contatti in index.html):
   - Indirizzo reale
   - Orari di apertura
   - Email
   - `tel:+39...` — numero di telefono
   - `https://wa.me/39...` — WhatsApp (solo cifre, es. 393331234567)
   - Link Instagram

2. **robots.txt** e **sitemap.xml**:
   - Sostituire `https://angolomeraviglie.it` con il tuo dominio

3. **Galleria**:
   - Sostituire i placeholder con foto reali dei prodotti (aggiungere `background-image: url(...)` alle classi `.gallery-1` ecc. oppure usare tag `<img>`)

## Galleria / carosello

- Foto originali: cartella **`carosello/`** (nella root del progetto)
- Foto ottimizzate per il sito: **`assets/images/carosello/`**

Dopo aver aggiunto o cambiato foto in `carosello/`:

```bash
.venv/bin/python scripts/build_carousel.py
```

## Avvio locale

```bash
python3 -m http.server 8000
```

Poi apri http://localhost:8000
