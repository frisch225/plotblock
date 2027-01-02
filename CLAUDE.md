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
3. **Idee:** Zuerst Erzählform, Kamera und Look wählen („Wechselnde Formen“), dann 5 Ideen dazu notieren, die beste nehmen. Sie darf keiner früheren Folge ähneln (`folgen.json`): anderer Ort, anderes Problem, andere Art von Wendung. Nicht dieselbe Vorlage neu füllen, denn YouTube vergütet Massenware nicht.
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

## Was bei den Zuschauern ankommt (Auswertung vom 28.12.2026)
Verlaufskurven gibt es für 11 Folgen, Aufrufe für 14. Das sind Hinweise, keine Beweise. Bei jeder neuen Kurve prüfen und berichtigen.

| Folge | Aufrufe | im Schnitt gesehen | noch dabei bei 7 s / Hälfte / Ende |
|---|---|---|---|
| Oma | 3852 | 83 % | 63 % / 47 % / 39 % |
| Ich habe im Museum etwas zerbrochen (30.12.) | 2783 | 87 % | 61 % / 49 % / 40 % |
| Ich entschuldige mich niemals (Kurve vom 31.12., Aufrufe vom 01.01.) | 1695 | 86 % | 65 % / 51 % / 46 % |
| Jede Nacht trampelt jemand über mir (01.01.) | 1470 | 78 % | 69 % / 57 % / 28 % |
| Der klaut mir meinen Parkplatz (01.01.) | 1253 | 76 % | 60 % / 42 % / 35 % |
| Mein Navi lügt | 1282 | 89 % | 68 % / 55 % / 38 % |
| Der rote Knopf | 1929 | 79 % | 65 % / 49 % / 34 % |
| In meinem Kühlschrank wohnt jemand | 1199 | 71 % | 60 % / 41 % / 32 % |
| An meiner Angel hängt etwas Riesiges | 1166 | 68 % | 61 % / 45 % / 31 % |
| Alle Tüten auf einmal (02.01., nur 82 Aufrufe ausgewertet) | 423 | 48 % | 48 % / 29 % / 16 % |
| Mein Spiegelbild ist weg | 1487 | 62 % | 57 % / 41 % / 20 % |

- **Ein klarer Konflikt schlägt ein Rätsel.** Oma (jemand verfolgt mich) und Knopf (nicht drücken) versteht man sofort. Beim Spiegelbild muss man mitdenken und lesen, dort springen die meisten ab. Regel: Wer will was, und was steht im Weg, muss nach 3 Sekunden ohne Nachdenken klar sein.
- **Sekunde 4 bis 9 ist die Klippe.** Nach dem Einstieg verlieren hier fast alle Folgen am steilsten: Spiegelbild 35 % (4,4 bis 6,8 s), Knopf 20 % (4,4 bis 6,3 s), Oma 18 % (6,9 bis 9 s). Bei Spiegelbild (2,0 bis 4,8 s) und Knopf (5,2 bis 6,8 s) spricht um diese Stelle niemand. Regel: Zwischen Sekunde 3 und 9 keine Sprechpause über 0,5 s, und genau dort kommt die erste große Verschärfung.
- **Schlagabtausch hält besser als eine Ankündigung (28.12., Hinweis).** Das Navi hält zwischen 4 und 9 Sekunden am besten (nur rund 14 % springen ab): Dort kommt Befehl, sofort Widerspruch. Der Kühlschrank verliert zwischen 4,2 und 7,8 s rund 36 %: Dort kündigt Kubi nur seinen Plan an („Heute Nacht schnappe ich ihn mir“) und danach spricht bis Sekunde 10 niemand. Regel: In dieser Zeit keine Pläne ankündigen, sondern Gegenwehr zeigen.
- **Ein ruhiger Sprecher ohne Widerspruch hält nicht (02.01., Hinweis).** „Alle Tüten“ (Tierdoku) verliert zwischen 4,2 und 7,7 s fast die Hälfte, nur 25 % wischen nicht sofort weg: bisher der schwächste Wert. Eine Tierdoku nur wiederholen, wenn vorn ein Unfall oder Streit passiert.
- **Nichts Wichtiges nur als Schrift im Bild zeigen.** Was man für die Geschichte braucht, wird auch gesagt oder gespielt.
- **Der Einstieg entscheidet über die Hälfte.** Rund die Hälfte wischt sofort weiter. Am besten hielt der Panik-Einstieg vom Spiegelbild (58 % blieben, Oma 52 %, Knopf 49 %, Kühlschrank 46 %, Navi 44 %, Angel 38 %). Ideal: Panik-Einstieg plus einfacher Konflikt.
- **Bei verständlichen Folgen bleibt, wer die Hälfte schafft.** Oma verliert danach nur noch wenig (47 auf 39 %), Knopf etwas mehr (49 auf 34 %), das Spiegelbild halbiert sich (41 auf 20 %). Bloßes Kürzen hilft also weniger als ein stärkerer Anfang. 25 bis 33 Sekunden vorerst beibehalten.
- **Dieselbe Folge nie zweimal veröffentlichen** (zweite Fassung vom Knopf: 4 Aufrufe).
- **Abstand halten:** Aufzug und Angel gingen am 25.12. gleichzeitig online. Angel kam auf 1124 Aufrufe, Aufzug auf 6. Einmal passiert, deshalb nur Vermutung, aber lieber eine Folge pro Tag. Über den Inhalt vom Aufzug sagt die 6 nichts.

**Kurven abrufen:** Zapier „YouTube API GET“ mit `https://youtubeanalytics.googleapis.com/v2/reports`, `ids=channel==MINE`, `metrics=audienceWatchRatio`, `dimensions=elapsedVideoTimeRatio`, `filters=video==<ID>`, dazu `startDate` und `endDate`. Für den Anteil, der nicht sofort wischt: `metrics=views,engagedViews,averageViewPercentage`, `dimensions=video`, `sort=-views`. Daten kommen 2 bis 3 Tage später. Die Kurve durch ihren ersten Wert teilen, dann mit den Zeiten in `tl.json` vergleichen.

## Wechselnde Formen (Auftrag von Louis, 29.12.2026)
Louis fand, dass Gespräche und Animationen in jedem Video gleich sind. Deshalb wechselt die Form von Folge zu Folge. **Erkennungszeichen bleiben:** Kubi mit türkisen Haaren und lila Hoodie, seine Sturheit, die Untertitel. **Alles andere darf sich ändern.**

**Pflicht bei jeder neuen Folge:** In `folgen.json` je Folge `"form"` (Erzählform), `"kamera"` und `"look"` eintragen. Vorher die letzten 3 Folgen ansehen. Die Erzählform darf in den letzten 3 Folgen nicht vorgekommen sein, Kamera und Look müssen sich von der letzten Folge unterscheiden. „Streit zu zweit“ höchstens jede vierte Folge.

| Erzählform | Kurz |
|---|---|
| Streit zu zweit | zwei Figuren, Schlagabtausch (Folgen 1 bis 16, bis auf 7 und 11, dann Folge 24) |
| Erzähler lügt | Kubi erzählt ruhig, die Bilder zeigen das Gegenteil (Folge 17) |
| Fast ohne Worte | höchstens 3 gesprochene Sätze, alles über Bewegung, Geräusche, Musik (Folge 22) |
| Nachrichtensendung | Studio und Reporter vor Ort, im Hintergrund geht alles schief (Folge 20) |
| Sprachnachrichten | Kubi spricht Nachrichten auf, die Lage wird von Mal zu Mal schlimmer |
| Tierdoku | ruhiger Sprecher beschreibt Kubi wie ein wildes Tier |
| Verhör | Aussagen und Rückblenden widersprechen sich (Folge 21) |
| Das Bild lügt | man sieht, was Kubi sich einbildet, die anderen sagen die Wahrheit, dann der Schnitt in die Wirklichkeit (Folge 23) |
| Rückwärts erzählt | Beginn mit der Katastrophe, dann mehrmals zurückgespult bis zur winzigen Ursache (Folge 25, Spulbild in `szene.js`) |

| Kamera | Look |
|---|---|
| Verfolgung, läuft mit (Vorbild Folge 24, fährt in der Gondel mit) | Klötzchen (`engine/kit.js`) |
| durch Kubis Augen (Vorbild Folge 23) | Knetfiguren (`engine/knete.js`, Wort-Untertitel mit `werkzeuge/zeitplan_wort.py`, Vorbild Folge 25) |
| Kran und Gegenschüsse (Vorbild Folge 25) | |
| von oben, Miniatur (Vorbild Folge 22) | Schwarz-Weiß oder Farbstich, Nacht (Vorbild Folge 21) |
| Handy- oder Überwachungskamera | Papier-Optik (`engine/papier.js`, Vorbild Folge 20) |
| eine Einstellung ohne Schnitt | |

- Figuren nicht nur nebeneinander von vorn zeigen: höchstens 2 solche Einstellungen pro Folge. Sonst Bewegung, Seitenansicht, Nahaufnahme, Blick von oben oder unten.
- Auch die Wendung wechselt: nicht jedes Mal wird Kubi mit den eigenen Worten geschlagen oder fällt irgendwo hinein.
- Neue Figuren sind erwünscht (Nachbarin, schlaues Kind, Tier). Neue echte Stimmen nur mit Aufnahmen, die Louis liefert und für die die Leute zugestimmt haben. Bis dahin `stimme` und `tonhoehe` nutzen.
- Der Einstieg bleibt: Handlung läuft ab Bild 1, Konflikt nach 3 Sekunden klar. Der Satz „Schlagabtausch hält besser“ gilt für Dialogfolgen. In anderen Formen übernimmt ein Widerspruch oder ein Unfall in Sekunde 3 bis 9 diese Aufgabe.
- Ob das mehr Aufrufe bringt, ist offen. Nach je 3 Folgen einer Form vergleichen, vorher nichts daraus schließen.

## Regeln für die Geschichten
- Zuerst „Was bei den Zuschauern ankommt“ lesen und einhalten.
- 20 bis 35 Sekunden, Hochformat 1080 x 1920, 30 Bilder pro Sekunde.
- **Einstieg:** Die Handlung läuft im ersten Bild schon (Flucht, Sturz, Streit, etwas geht schief), niemand kommt erst herein. Starker Gesichtsausdruck, viel Bewegung. Der erste gesprochene Satz beginnt vor Sekunde 0,3 und nennt die ganze Lage so, dass man das Warum wissen will.
- Alle 3 bis 5 Sekunden passiert etwas. Kubi hat immer einen Gegner, das kann auch ein Tier, ein Ding oder die Wahrheit sein.
- Titel macht neugierig und verrät die Wendung nicht. Keine Versionsnummern im Dateinamen, denn er wird zum Titel.
- Am Ende eine Wendung, möglichst als Endlosschleife. Auch ohne Ton verständlich.
- Kurze gesprochene Sätze, höchstens 3 Figuren und 2 Orte.
- Keine Marken, bekannten Figuren, echten Personen, Gewalt, Politik oder gefährliches Nachmachen. „Roblox“ nirgends schreiben.

## Wenn etwas nicht klappt
Höchstens zwei Anläufe pro Fehler. Lieber keine Folge als eine schlechte: Stand pushen und kurz melden, woran es hängt. Pro Lauf genau eine Folge.
