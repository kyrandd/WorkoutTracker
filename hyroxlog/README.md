# HyroxLog – workout-tracker voor kracht & HYROX

Een snelle, mobielvriendelijke workout-tracker (dark mode) voor hypertrofie en HYROX-conditionering. De app draait 100% in de browser: geen server, geen database. Alle data staat in `localStorage` op je toestel.

## Functies

- **Schema's (templates)**: aanmaken, bewerken, dupliceren en verwijderen. Er staat één voorbeeldschema klaar dat je gewoon kunt wissen.
- **Start lege workout** om direct te loggen.
- **Oefeningendatabase**: ruim 60 gym- en HYROX-oefeningen (SkiErg, Sled Push/Pull, Burpee Broad Jumps, Rowing, Farmers Carry, Sandbag Lunges, Wall Balls, …) plus eigen oefeningen.
- **Loggen**: kracht = kg, reps, RPE en dropset; HYROX/cardio = kg, meter, reps en tijd (mm:ss), per oefening aan of uit te zetten.
- **Vorige prestatie**: elke oefening toont “Vorige: 3x8 @ 65kg”, en de velden tonen de vorige waarden als grijze placeholder. Vink je een lege set af, dan worden die waarden automatisch ingevuld.
- **Rusttimer** met 60/90/120/180 s, ±15 s, geluid en trilling. Start automatisch na een set; bij een superset pas na de laatste oefening van de ronde.
- **Supersets/circuits**: selecteer meerdere oefeningen en kies “Als superset”, of tik op de koppelknop tussen twee oefeningen. Elke superset krijgt een eigen kleur en badge (“SUPERSET A · 1/2”).
- **Geschiedenis**: datum, duur, volume (kg × reps) en alle sets; trainingen herhalen of als schema opslaan.
- **Export/Import JSON** onder Instellingen.
- **PWA**: via Safari “Zet op beginscherm” en daarna fullscreen, met offline cache via een service worker.

## Mappenstructuur

```
hyroxlog/
├── .github/workflows/deploy.yml   # bouwt en publiceert automatisch naar GitHub Pages
├── public/
│   ├── icons/                     # app-iconen (apple-touch-icon, 192, 512, maskable)
│   ├── manifest.json              # PWA-manifest (relatieve paden)
│   ├── sw.js                      # service worker (offline)
│   └── .nojekyll
├── src/
│   ├── components/
│   │   ├── ExerciseCard.jsx       # oefening met sets, vorige prestatie, superset-markering
│   │   ├── ExercisePicker.jsx     # zoeken/filteren, multi-select, eigen oefening
│   │   ├── HistoryView.jsx
│   │   ├── RestTimer.jsx
│   │   ├── SettingsView.jsx       # rust-instellingen, export/import, reset
│   │   ├── StartView.jsx
│   │   ├── TabBar.jsx
│   │   ├── TemplatesView.jsx      # schema's + editor
│   │   ├── WorkoutView.jsx        # actieve workout
│   │   └── ui.jsx                 # knoppen, iconen, modal, toggle
│   ├── lib/
│   │   ├── exercises.js           # oefeningendatabase + voorbeeldschema
│   │   ├── sound.js               # piepje einde rust
│   │   ├── storage.js             # localStorage-laag
│   │   └── utils.js               # tijd, volume, supersets, samenvattingen
│   ├── App.jsx                    # state, opslag, workoutlogica
│   ├── index.css                  # Tailwind v4
│   └── main.jsx
├── index.html                     # PWA-metatags
├── package.json
└── vite.config.js                 # base: './'
```

## Lokaal draaien

Vereist: [Node.js](https://nodejs.org) 20 of nieuwer.

```bash
npm install
npm run dev        # open http://localhost:5173
npm run build      # productiebuild in dist/
npm run preview    # test de build lokaal
```

Wil je op je iPhone testen in hetzelfde wifi-netwerk? Gebruik dan `npm run dev -- --host` en open het getoonde netwerkadres.

## Publiceren op GitHub Pages

### 1. Repository aanmaken
Ga naar <https://github.com/new>, kies een naam (bijvoorbeeld `hyroxlog`), laat “Add a README” **uit** en klik op **Create repository**.

### 2. Code pushen
Open een terminal in deze projectmap:

```bash
git init
git add .
git commit -m "Eerste versie HyroxLog"
git branch -M main
git remote add origin https://github.com/GEBRUIKERSNAAM/hyroxlog.git
git push -u origin main
```

Vraagt Git om een wachtwoord, gebruik dan een **Personal Access Token** (GitHub → Settings → Developer settings → Personal access tokens) of log in via GitHub Desktop of `gh auth login`.

### 3. GitHub Pages activeren
1. Ga in je repository naar **Settings → Pages**.
2. Kies bij **Build and deployment → Source** voor **GitHub Actions**.
3. Ga naar het tabblad **Actions**. De workflow “Deploy naar GitHub Pages” draait automatisch (anders: open de workflow en kies **Run workflow**).
4. Na ongeveer een minuut staat de app op `https://GEBRUIKERSNAAM.github.io/hyroxlog/`.

Elke volgende `git push` naar `main` publiceert automatisch een nieuwe versie.

### 4. Op je iPhone-beginscherm zetten
1. Open de link in **Safari** (niet in Chrome of een in-app browser).
2. Tik op het deelicoon → **Zet op beginscherm** → **Voeg toe**.

## Belangrijk over je data

- **Safari en de beginschermapp delen geen opslag.** Data die je in een Safari-tabblad invoert, zie je niet in de app op je beginscherm (en omgekeerd). Kies één van beide; gebruik bij voorkeur de beginschermapp.
- Data staat **alleen op dat toestel**. Als je de app verwijdert of de websitedata wist, ben je alles kwijt. Maak dus regelmatig een **Export JSON** (op iPhone opent het deelmenu, kies dan “Bewaar in Bestanden”).
- Wijzig je de repositorynaam of gebruikersnaam, dan verandert het adres. Je oude data blijft dan achter op het oude adres; zet die over via export en import.
