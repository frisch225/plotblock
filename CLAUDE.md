# Plotblock – Werkstatt für die Shorts

YouTube-Kanal **Plotblock** (@plotblock2, Kanal-ID `UCe39o76UHxecEVNOguamzlg`). Deutsche Kurzgeschichten in Klötzchen-Optik. Hauptfigur **Kubi**: Sturkopf, türkise Haare, lila Hoodie, hört nie auf andere. Zweite Figur: **der alte Kubi**, genervt, Brille, weißer Bart.

## Stand der Freigabe (23.12.2026)
- **Produktionsläufe laden immer PRIVAT hoch.** Veröffentlichen ist nicht ihre Aufgabe.
- Louis möchte, dass jeden Tag um 16:45 Uhr das älteste private Video automatisch öffentlich wird. Dafür gibt es den Zapier-Workflow „Plotblock: täglich ein Video aus dem Vorrat veröffentlichen“. Er ist seit 23.12.2026 an. Nur Louis lässt ihn ändern, im Chat.
- Kinder-Angabe von Louis: **nicht speziell für Kinder**. Deshalb Geschichten für Jugendliche und Erwachsene schreiben (Alltag, Ironie, Spannung), Kinder nicht gezielt ansprechen.
- `louisfrische2.2@gmail.com` und das Oma-Video gehören Louis.
- Vorrat: höchstens 10 private Videos. Will Louis eins zurückhalten, stellt er es auf „nicht gelistet“.

## Ablauf für eine neue Folge
1. `./setup.sh` (lädt Sprachmodelle, dauert ein paar Minuten).
2. **Auswerten:** Aufrufe und Verlauf der letzten Folgen über Zapier lesen (YouTube „Get Report“, `video_top` mit `averageViewDuration` und `averageViewPercentage` sowie `video_traffic_source_type`; Daten kommen 1 bis 2 Tage später, `sort_by` nur als `-views` oder weglassen; Videodaten per GET `https://www.googleapis.com/youtube/v3/videos?part=statistics,status&id=...`). Zahlen in `folgen.json` eintragen. Erkenntnisse erst ab etwa 5 veröffentlichten Folgen ableiten, vorher als Vermutung kennzeichnen. Private Videos haben keine aussagekräftigen Zahlen.
3. **Idee:** 5 Ideen notieren, die beste nehmen. Sie darf keiner früheren Folge ähneln (`folgen.json`): anderer Ort, anderes Problem, andere Art von Wendung. Nicht dieselbe Vorlage neu füllen, denn YouTube vergütet Massenware nicht.
4. **Bauen:** Ordner `folgen/<nr>-<titel>/` mit `folge.json`, `szene.js`, `ton.py`. Vorbild ist `folgen/001-der-rote-knopf`.
   - Erst `folge.json` mit den Zeilen schreiben, dann `python3 werkzeuge/stimmen.py folgen/<nr>`. Zeilen unter Treffer 0.8 umformulieren.
   - Danach Szenenschnitte (`szenen`) und `start` an die echten Längen anpassen. `szenen_echt` weglassen, das gibt es nur bei Folge 1.
   - `python3 werkzeuge/zeitplan.py folgen/<nr>` ohne WARNUNG.
   - `szene.js`: neue Kulissen aus `box`, `cyl`, `makeSign`; Figuren aus `makeKubi(alt)`. Bei `zeilen` ist `wer` entweder `k` (Kubi) oder `o` (alter Kubi).
   - `ton.py`: Musik und Geräusche aus `werkzeuge/tonlib.py`.
5. **Prüfen vor dem Rendern:** `python3 werkzeuge/rendern.py folgen/<nr> bilder <Zeiten>` mit mindestens 2 Bildern pro Szene, Bild ansehen. Köpfe und Schilder nicht abgeschnitten, Untertitel lesbar, letztes Bild passt zum ersten.
6. `python3 folgen/<nr>/ton.py`, dann `python3 werkzeuge/rendern.py folgen/<nr> video`. Fertiges Video auf Länge, Ton und ein paar Bilder prüfen.
7. **Ablegen:** committen und auf `main` pushen, dann in Zapier „Google Drive: Upload File“ mit
   - Datei: `https://raw.githubusercontent.com/frisch225/plotblock/main/videos/<Titel, URL-kodiert>.mp4`
   - Ordner: `1Y976fnPqBvjA1Azaoy9w7pGnUPMwTp5B` („Plotblock Shorts fertig“)
   - Der Workflow „Plotblock Shorts aus Drive privat zu YouTube“ lädt es dann hoch. Nie zusätzlich direkt hochladen, sonst gibt es die Folge doppelt.
8. Nach ein paar Minuten auf dem Kanal nachsehen, `youtube_id` in `folgen.json` eintragen, pushen. In `videos/` nur die letzten 3 Folgen behalten.

## Regeln für die Geschichten
- 20 bis 35 Sekunden, Hochformat 1080 x 1920, 30 Bilder pro Sekunde.
- **Einstieg:** Die Handlung läuft im ersten Bild schon (Flucht, Sturz, Streit, etwas geht schief), niemand kommt erst herein. Starker Gesichtsausdruck, viel Bewegung. Der erste gesprochene Satz beginnt vor Sekunde 0,3 und nennt die ganze Lage so, dass man das Warum wissen will.
- Alle 3 bis 5 Sekunden passiert etwas. Möglichst zwei Figuren, die gegeneinander arbeiten.
- Titel macht neugierig und verrät die Wendung nicht. Keine Versionsnummern im Dateinamen, denn er wird zum Titel.
- Am Ende eine Wendung, möglichst als Endlosschleife. Auch ohne Ton verständlich.
- Kurze gesprochene Sätze, höchstens 3 Figuren und 2 Orte.
- Keine Marken, bekannten Figuren, echten Personen, Gewalt, Politik oder gefährliches Nachmachen. „Roblox“ nirgends schreiben.

## Wenn etwas nicht klappt
Höchstens zwei Anläufe pro Fehler. Lieber keine Folge als eine schlechte: Stand pushen und kurz melden, woran es hängt. Pro Lauf genau eine Folge.
