# Plotblock – Werkstatt für die Shorts

YouTube-Kanal **Plotblock** (@plotblock2, Kanal-ID `UCe39o76UHxecEVNOguamzlg`). Deutsche Kurzgeschichten in Klötzchen-Optik. Hauptfigur **Kubi**: Sturkopf, türkise Haare, lila Hoodie, hört nie auf andere. Zweite Figur: **der alte Kubi**, genervt, Brille, weißer Bart.

## Stand der Freigabe (27.12.2026)
- **Nächtliche Produktionsläufe bauen nur und pushen.** Hochladen (immer privat) macht die Tagesaufgabe, Veröffentlichen der Workflow um 16:45 Uhr.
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
7. **Ablegen:** committen und auf `main` pushen. **Nicht in Drive legen und nachts nicht hochladen:** YouTube-Uploads über Zapier scheitern zwischen Mitternacht und 9 Uhr deutscher Zeit immer an „429/throttled“, auch direkt (Test 27.12., 01:25). Louis hat am 27.12. gebeten, dass Claude selbst hochlädt. Das macht jeden Tag um 9:47 Uhr die geplante Aufgabe „Plotblock: fertige Folgen hochladen“.
   - Dafür müssen in `folgen.json` stehen: `titel` (genau wie der Dateiname in `videos/`), `youtube_id` leer und `"upload": "bereit"`. Die Beschreibung kommt aus `folge.json`.
   - `"upload": "wartet auf Louis"` heißt: nicht hochladen.
8. In `videos/` alle Folgen behalten, die noch keine `youtube_id` haben, dazu die letzten 3 hochgeladenen.

**Hochladen (nur 9 bis 24 Uhr):** Zapier „YouTube: Upload Video“ mit der Adresse `https://raw.githubusercontent.com/frisch225/plotblock/main/videos/<Titel, URL-kodiert>.mp4`, `private`, Kategorie 24, nicht für Kinder, ohne Benachrichtigung, Sprache `de`. Vorher auf dem Kanal nachsehen, ob der Titel schon da ist. Älteste Folge zuerst, höchstens 4 am Tag. Veröffentlichen übernimmt der Workflow um 16:45 Uhr: jeden Tag das älteste private Video, das mindestens 6 Stunden alt ist.

## Was bei den Zuschauern ankommt (Auswertung vom 27.12.2026)
Verlaufskurven gibt es für 3 Folgen, Aufrufe für 7. Das sind Hinweise, keine Beweise. Bei jeder neuen Kurve prüfen und berichtigen.

| Folge | Aufrufe | im Schnitt gesehen | noch dabei bei 7 s / Hälfte / Ende |
|---|---|---|---|
| Oma | 3852 | 83 % | 63 % / 47 % / 39 % |
| Der rote Knopf | 1929 | 79 % | 65 % / 49 % / 34 % |
| Mein Spiegelbild ist weg | 1487 | 57 % | 57 % / 41 % / 20 % |

- **Ein klarer Konflikt schlägt ein Rätsel.** Oma (jemand verfolgt mich) und Knopf (nicht drücken) versteht man sofort. Beim Spiegelbild muss man mitdenken und lesen, dort springen die meisten ab. Regel: Wer will was, und was steht im Weg, muss nach 3 Sekunden ohne Nachdenken klar sein.
- **Sekunde 4 bis 7 ist die Klippe.** Dort verlieren alle drei Folgen am meisten (Spiegelbild 35 %, Knopf 20 %, Oma 15 %). Bei Spiegelbild (2,0 bis 4,8 s) und Knopf (5,2 bis 6,8 s) spricht um diese Stelle niemand. Regel: Zwischen Sekunde 3 und 8 keine Sprechpause über 0,5 s, und genau dort kommt die erste große Verschärfung.
- **Nichts Wichtiges nur als Schrift im Bild zeigen.** Was man für die Geschichte braucht, wird auch gesagt oder gespielt.
- **Der Einstieg entscheidet über die Hälfte.** Rund die Hälfte wischt sofort weiter. Am besten hielt der Panik-Einstieg vom Spiegelbild (58 % blieben, Oma 52 %, Knopf 49 %). Ideal: Panik-Einstieg plus einfacher Konflikt.
- **Wer die Hälfte schafft, bleibt meist bis zum Schluss.** Kürzer hilft also weniger als ein stärkerer Anfang. 25 bis 33 Sekunden bleiben richtig.
- **Dieselbe Folge nie zweimal veröffentlichen** (zweite Fassung vom Knopf: 4 Aufrufe).
- **Abstand halten:** Aufzug und Angel gingen am 25.12. gleichzeitig online. Angel kam auf 1124 Aufrufe, Aufzug auf 6. Einmal passiert, deshalb nur Vermutung, aber lieber eine Folge pro Tag. Über den Inhalt vom Aufzug sagt die 6 nichts.

**Kurven abrufen:** Zapier „YouTube API GET“ mit `https://youtubeanalytics.googleapis.com/v2/reports`, `ids=channel==MINE`, `metrics=audienceWatchRatio`, `dimensions=elapsedVideoTimeRatio`, `filters=video==<ID>`, dazu `startDate` und `endDate`. Für den Anteil, der nicht sofort wischt: `metrics=views,engagedViews,averageViewPercentage`, `dimensions=video`, `sort=-views`. Daten kommen 2 bis 3 Tage später. Die Kurve durch ihren ersten Wert teilen, dann mit den Zeiten in `tl.json` vergleichen.

## Regeln für die Geschichten
- Zuerst „Was bei den Zuschauern ankommt“ lesen und einhalten.
- 20 bis 35 Sekunden, Hochformat 1080 x 1920, 30 Bilder pro Sekunde.
- **Einstieg:** Die Handlung läuft im ersten Bild schon (Flucht, Sturz, Streit, etwas geht schief), niemand kommt erst herein. Starker Gesichtsausdruck, viel Bewegung. Der erste gesprochene Satz beginnt vor Sekunde 0,3 und nennt die ganze Lage so, dass man das Warum wissen will.
- Alle 3 bis 5 Sekunden passiert etwas. Möglichst zwei Figuren, die gegeneinander arbeiten.
- Titel macht neugierig und verrät die Wendung nicht. Keine Versionsnummern im Dateinamen, denn er wird zum Titel.
- Am Ende eine Wendung, möglichst als Endlosschleife. Auch ohne Ton verständlich.
- Kurze gesprochene Sätze, höchstens 3 Figuren und 2 Orte.
- Keine Marken, bekannten Figuren, echten Personen, Gewalt, Politik oder gefährliches Nachmachen. „Roblox“ nirgends schreiben.

## Wenn etwas nicht klappt
Höchstens zwei Anläufe pro Fehler. Lieber keine Folge als eine schlechte: Stand pushen und kurz melden, woran es hängt. Pro Lauf genau eine Folge.
