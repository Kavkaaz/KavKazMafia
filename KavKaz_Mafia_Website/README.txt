KAVKAZ MAFIA — FiveM Website

INHALT
- public/index.html: Website mit Seitenwechsel ohne Scrollen zwischen den Bereichen
- public/assets/kavkaz-logo.webp: dein hochgeladenes Original-Logo
- public/assets/los-santos-red.png: dunkler Los-Santos-Hintergrund
- public/assets/track-01.mp3 bis track-03.mp3: deine drei hochgeladenen Songs
- server.js: Discord OAuth Login und serverseitige Admin-Prüfung

LOKAL STARTEN
1. Node.js 18 oder neuer installieren.
2. Im Projektordner ein Terminal öffnen.
3. npm install
4. .env.example in .env kopieren und die Werte eintragen.
5. npm start
6. http://localhost:3000 öffnen.

DISCORD LOGIN / ADMIN PANEL EINRICHTEN
1. Unter https://discord.com/developers/applications eine Discord Application erstellen.
2. Unter OAuth2 -> Redirects diese Callback-Adresse eintragen:
   http://localhost:3000/auth/discord/callback
   Für Livebetrieb stattdessen die HTTPS-Domain verwenden und DISCORD_REDIRECT_URI entsprechend ändern.
3. Client ID und Client Secret in .env eintragen. Das Client Secret niemals in HTML/JavaScript veröffentlichen.
4. Deine Discord User ID aktivieren: Discord -> Einstellungen -> Erweitert -> Entwicklermodus einschalten, dann dein Profil rechtsklicken -> Benutzer-ID kopieren.
5. Diese ID in ADMIN_DISCORD_IDS eintragen. Mehrere Admins mit Komma trennen.
6. SESSION_SECRET durch eine lange zufällige Zeichenfolge ersetzen.
7. Server neu starten und oben rechts „Discord Login“ anklicken.
8. Der Admin-Menüpunkt erscheint nur, wenn die eingeloggte Discord-ID in ADMIN_DISCORD_IDS freigeschaltet ist.

WICHTIG
- Das Admin-Panel ist absichtlich nicht allein durch einen Frontend-Schalter geschützt. Die Freigabe erfolgt serverseitig anhand der Discord User ID.
- Discord OAuth muss auf einer erreichbaren Website mit korrekt eingestellter Redirect-URL laufen. localhost funktioniert nur lokal.
- Songs sind lokal eingebunden. Bitte nur Audio verwenden, für das ihr die nötigen Nutzungsrechte habt. Browser blockieren Autoplay häufig; der erste Play-Klick startet die Wiedergabe. Danach springt der Player automatisch zum nächsten Titel.
- Die Website ist eine fiktive FiveM-RP-Präsentation mit kaukasischer/tschetschenischer Inspiration.


RENDER-DEPLOY (render.yaml ist enthalten)
1. Projekt in ein GitHub-Repository hochladen (ohne .env-Datei).
2. Bei Render anmelden und New -> Blueprint wählen.
3. Das GitHub-Repository verbinden; Render erkennt render.yaml.
4. Die abgefragten Werte eintragen:
   DISCORD_CLIENT_ID = Application ID aus Discord Developer Portal
   DISCORD_CLIENT_SECRET = Client Secret aus Discord Developer Portal
   DISCORD_REDIRECT_URI = https://DEIN-SERVICE.onrender.com/auth/discord/callback
   ADMIN_DISCORD_IDS = deine Discord User ID (optional weitere IDs kommasepariert)
5. Erst nach Erstellung des Render-Service die tatsächliche onrender.com-Adresse kopieren.
   Falls sie vorher noch nicht bekannt war, DISCORD_REDIRECT_URI in Render -> Environment
   nachtragen und speichern/deployen.
6. In Discord Developer Portal -> OAuth2 -> Redirects exakt dieselbe
   https://DEIN-SERVICE.onrender.com/auth/discord/callback eintragen.
7. Render-Service neu deployen. Danach Website und Discord Login testen.

WICHTIG: Niemals Client Secret oder SESSION_SECRET in GitHub/HTML veröffentlichen.
Free Render-Webdienste schlafen bei 15 Minuten Inaktivität ein und wachen beim nächsten
Besuch wieder auf; der erste Aufruf kann etwa eine Minute dauern. Die kostenlose Stufe
ist für Hobby-/Testprojekte gedacht. Express-Standardsitzungen liegen hier im RAM und
können nach Neustarts/Spin-down verloren gehen; Nutzer müssen sich dann erneut anmelden.
