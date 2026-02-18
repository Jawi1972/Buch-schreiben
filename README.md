# Schreibfortschritt teilen

Eine webbasierte App für Autor*innen, um den Schreibfortschritt am Manuskript zu verfolgen und zu teilen.

## Funktionen

- **Projekte hinzufügen** – Titel, Wortziel, Kapitel (optional)
- **Fortschritt tracken** – Aktuelle Wortanzahl anpassen, Fortschrittsbalken
- **Teilen** – Text in Zwischenablage kopieren oder per Web Share API teilen
- **Lokal gespeichert** – Deine Daten bleiben im Browser (localStorage)

## Starten

Öffne einfach die Datei `index.html` im Browser:

```
file:///C:/Users/Jwitt/buchfortschritt/index.html
```

Oder starte einen lokalen Server (optional, für bessere Funktionalität):

```
npx serve .
```

Dann im Browser: http://localhost:3000

## Teilen

Beim Klick auf "Teilen" wird ein Text erzeugt, den du z.B. in Social Media oder bei deinen Leser*innen posten kannst:

```
✍️ Ich schreibe gerade an "Mein neuer Roman"

📝 25.000 von 80.000 Wörter (31%)
```
