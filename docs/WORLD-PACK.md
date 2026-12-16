# World Pack v1 · Un mondo giocabile anche offline

**Proposta da implementare.** Il gioco attuale continua a usare [le risorse incluse in `pimpa/dist`](../ARCHITECTURE.MD). Qui definiamo cosa devono produrre gli autori del catalogo e i generatori, e cosa devono accettare il sito e l’app desktop.

Un mondo contiene la plancia illustrata, i personaggi, le scene e le voci per una fascia d’età. Il motore fornisce regole, percorsi e animazioni disponibili. Il pacchetto può scegliere una scena di consegna e una caramella, ma solo il motore può stabilire che dalla casella 29 si torna alla 5.

## Come si sceglie la lingua

| Situazione | Comportamento atteso |
| --- | --- |
| Gioco di catalogo | Il menu della singola partita offre Italiano, English, Svenska e Deutsch. Preseleziona l’ultima scelta disponibile per quel gioco, poi la lingua dell’app se disponibile, infine quella predefinita del mondo. |
| Richiesta scritta o dettata | Individua la lingua della frase originale. Per la dettatura usa una sessione dedicata alla creazione, separata dai comandi di turno. Mostra la lingua proposta e consenti all’adulto di cambiarla prima della generazione. |
| Richiesta breve, mista o in lingua non supportata | Chiedi di scegliere tra le lingue supportate prima di avviare la creazione a pagamento. Permetti di riformulare o annullare. Nessuna traduzione implicita in italiano. |
| Ripresa | Ripristina la lingua della partita. Per cambiarla usa una variante completa dello stesso mondo alla successiva pausa fra turni. Se manca, conserva la scelta corrente. |

Con l’app in italiano, «Ich möchte einen Wald mit freundlichen Drachen» produce un mondo in tedesco. Titoli, caselle, regole, indicazioni, sottotitoli, suggerimenti al microfono, comandi e narratrice seguono il tedesco. I menu dell’account possono rimanere in italiano. Un mondo generato inizialmente contiene la lingua confermata. Una traduzione successiva aggiunge una lingua in una nuova revisione.

## Contenuto del pacchetto

Un archivio ZIP contiene un `manifest.json` in UTF-8 e i soli file elencati nel manifesto. Il sito può servire le stesse risorse separatamente sotto il medesimo manifesto. L’app desktop deve poterle installare tutte prima di dichiarare il mondo disponibile offline.

| Percorso proposto | Contenuto |
| --- | --- |
| `manifest.json` | Identità, versioni, lingue, fascia d’età e indice dei file. |
| `board.json` | Per ciascuna casella del percorso, riferimenti all’illustrazione, alla scena e alle chiavi del testo. Le pedine hanno identificativi stabili. |
| `scenes.json` | Sequenza di gesti del repertorio del motore, personaggi, oggetti, punti di contatto e riferimenti ai tempi di ciascuna battuta. |
| `art/` | Immagini PNG o WebP senza scritte. Il motore sovrappone numeri, frecce ed etichette con la stessa geometria nella vista 3D e in quella compatibile. |
| `locales/<tag>/text.json` | Titolo, nomi di fantasia, testi delle caselle, battute, istruzioni, testi alternativi e sottotitoli. |
| `locales/<tag>/audio/` e `locales/<tag>/timing.json` | MP3 del mondo, durata e istanti dei gesti per ciascuna battuta. I tempi dipendono dalla registrazione. |

Esempio di intestazione del manifesto per la variante tedesca. L’estratto omette l’indice obbligatorio `files`.

```json
{
  "schemaVersion": 1,
  "worldId": "forest-lanterns",
  "revision": 3,
  "ruleset": { "id": "goose.standard", "version": 1 },
  "ageBand": "5-6",
  "defaultLocale": "de-DE",
  "locales": ["de-DE"],
  "animationSetVersion": 1,
  "languagePackVersion": 1,
  "safetyPolicyVersion": 1
}
```

- `schemaVersion` identifica il formato. Ogni versione incompatibile richiede un lettore dedicato o una migrazione esplicita.
- La terna `worldId`, `ageBand`, `revision` è immutabile. A parità di terna, rifiuta contenuti diversi. Ogni modifica richiede una nuova revisione, nuovi controlli e nuova approvazione.
- `ruleset` seleziona un percorso e regole già installati. Il lettore verifica l’esistenza delle versioni richieste per regole, repertorio animato e risorse linguistiche. La politica di sicurezza deve essere ancora accettata dall’app.
- `defaultLocale` deve apparire una sola volta nella lista di lingue, priva di duplicati. Ogni lingua dichiarata deve essere completa. Il catalogo iniziale richiede tutte e quattro le lingue.
- `files` contiene una voce per ogni risorsa, con `path`, `mediaType`, `bytes` e `sha256` dei byte estratti. Il manifesto stesso resta fuori dall’indice. La sua impronta identifica anche tutti i file elencati.
- Nessun nome assegnato dai giocatori, salvataggio, testo della richiesta originale, registrazione del microfono, trascrizione, chiave API o dettaglio di pagamento entra nel pacchetto. I nomi di fantasia dei personaggi possono comparire nelle storie.

## Contenuti per età

L’adulto sceglie una fascia per la partita. Queste durate sono obiettivi da misurare con partite complete. Non richiedono di memorizzare l’età dei partecipanti.

| Fascia e codice | Durata indicativa | Regole e messa in scena |
| --- | --- | --- |
| 3–4 anni · `3-4` | 5–10 minuti | Percorso breve, un’istruzione per volta, gesti ampi, oggetti ben visibili, pause per rispondere. Tutto comprensibile senza leggere. |
| 5–6 anni · `5-6` | 10–20 minuti | Percorso standard, due brevi battute, azione e risposta fra personaggi, passaggio di oggetti e indizi visivi. |
| Dai 7 anni · `7+` | 20–30 minuti | Percorso più articolato, piccole scoperte in sequenza, più personaggi e cambi di punto di vista. Scelte solo quando previste dalle regole. |

La fascia seleziona una variante approvata prima dell’inizio. Cambiare percorso richiede una nuova partita. In ogni fascia si può ridurre il movimento o saltare una scena senza perdere le indicazioni su come proseguire. Si applicano i [controlli sui contenuti per età](CONTENT-SAFETY.md) anche alle combinazioni di immagini, voce e gesti.

## Aggiungere una lingua

Il registro delle lingue dell’app è comune al sito e al desktop. Per il primo rilascio proponiamo i codici `it-IT`, `en-GB`, `sv-SE`, `de-DE`. Un pacchetto linguistico dell’app contiene i comandi e la guida comuni a tutti i mondi. I file in `locales/` contengono le battute specifiche di ciascun mondo.

1. Copiare il modello di pacchetto linguistico. Indicare codice, nome nella lingua originale, varianti regionali compatibili, plurali e convenzioni per pronunciare i numeri.
2. Tradurre l’interfaccia, le istruzioni di turno, gli annunci accessibili e le risposte agli errori. Preparare le registrazioni comuni della guida. Verificare che i caratteri installati coprano le lettere necessarie.
3. Associare parole brevi, sinonimi, negazioni e frasi da ignorare alle azioni `roll`, `move`, `continue`, `repeat`, `stop`, `yes`, `no`. Includere esempi positivi e negativi per fase. Usare dati dichiarativi e conservare distinzioni come å, ä e ö.
4. Indicare separatamente la disponibilità del riconoscimento OpenAI e quella di un modello locale collaudato. L’app gestisce download, versione, dimensione e verifica del modello fuori dai mondi. Se manca il riconoscimento, restano pulsanti e narratrice. Il passaggio alla rete è sempre esplicito.
5. Per ogni mondo da offrire nella lingua, completare testi, voce e tempi. Far controllare naturalezza e pronuncia a una persona madrelingua. Pubblicare la lingua nel menu solo dopo le prove di completezza e sicurezza.

La prova di estensibilità consiste nell’aggiungere una quinta lingua di test tramite il registro e le risorse. Le regole, il lettore delle scene e le schermate devono funzionare senza condizioni speciali per il nuovo codice. Un eventuale nuovo motore di riconoscimento va verificato separatamente.

## Esempio di regia per la casella 29

Nella [scena attuale](../pimpa/dist/stories.js), la pedina, la strega e la caramella iniziano insieme dopo 220 ms e terminano il movimento dopo altri 1.900 ms. La [registrazione italiana](../pimpa/dist/assets/voce/29.mp3) dura 8,856 secondi. Per la nuova versione proponiamo una sequenza che segue le parole, senza inserire un nome personale nella traccia comune.

> Guarda, la strega ti offre una caramella! Tieniti forte… si vola alla casella cinque!

> Schau mal, die Hexe schenkt dir ein Bonbon! Halt dich fest, wir fliegen zu Feld fünf!

Esempio di tempi in millisecondi per due nuove registrazioni ipotetiche della fascia 5–6.

| Gesto | Italiano | Tedesco | Cosa si vede |
| --- | ---: | ---: | --- |
| `notice` | 0 | 0 | La pedina si gira verso il fruscio e la strega si affaccia da dietro un albero. |
| `offer` | 1.000 | 1.400 | La strega apre la mano. La pedina segue la caramella con gli occhi. |
| `handoff` | 2.700 | 3.100 | Le mani si incontrano. La caramella passa alla pedina senza sparire o duplicarsi. |
| `react` | 3.600 | 4.000 | La pedina sorride, solleva la caramella e si prepara al salto. |
| `lift` | 4.700 | 5.300 | Una scia di stelle rivela il numero 5. La pedina prende lo slancio. |
| Fine | 6.200 | 7.000 | La scena lascia il posto allo spostamento sulla plancia. |

Nel file tedesco `timing.json`, la scena e il testo si collegano attraverso la chiave stabile `cell.29`. L’estratto seguente usa i tempi dell’esempio.

```json
{
  "cell.29": {
    "clip": "locales/de-DE/audio/29.mp3",
    "durationMs": 7000,
    "cuesMs": { "notice": 0, "offer": 1400, "handoff": 3100, "react": 4000, "lift": 5300 }
  }
}
```

Il motore percorre i gesti nell’ordine dichiarato da `scenes.json`. Ogni gesto della sequenza deve avere un istante nella lingua selezionata. La narrazione scandisce i gesti. A volume spento si usa un orologio locale con gli stessi riferimenti. In modalità a movimento ridotto si mostrano le pose chiave e la destinazione. Pausa e ripresa mantengono voce e gesti allineati. Rivedere o interrompere la scena annulla gli eventi precedenti. Solo il motore effettua il viaggio alla 5, una volta sola.

Per valutare la scena registrare gli istanti dei gesti con un orologio di prova. Dopo una pausa a 3.000 ms e cinque secondi di attesa, il passaggio della caramella in tedesco deve avvenire 100 ms dopo la ripresa. Per ogni lingua controllare anche a vista il contatto fra le mani e ascoltare la battuta completa. Scartare una presa con sillabe tagliate, pronuncia scorretta, cambi di timbro o indicazioni discordanti dalla plancia.

## Fiducia, installazione e ripresa

1. **Verificare la provenienza.** Per catalogo e download dal cloud, verificare una firma esterna sui byte del manifesto con una chiave pubblica dell’app. Per un mondo creato sul desktop con la chiave dell’adulto, l’app conserva una ricevuta locale protetta associata all’impronta del manifesto e alla versione della politica, dopo i [controlli di sicurezza e l’approvazione](CONTENT-SAFETY.md). Il solo hash dichiarato dal pacchetto non autentica la provenienza.
2. **Isolare il contenuto.** Prima di mostrare anche la miniatura, verificare in un’area temporanea il contenitore, i percorsi relativi, i limiti di file, byte estratti, pixel e durata audio stabiliti dall’app. Rifiutare duplicati anche dopo normalizzazione, collegamenti, percorsi esterni, archivi annidati, file extra, script, HTML, SVG e URL remoti. Verificare tipo effettivo, dimensioni e hash.
3. **Controllare la coerenza.** Convalidare il JSON con campi chiusi, riferimenti interni, corrispondenza fra caselle e regole, istruzioni di destinazione, lingue, gesti ammessi per età e tempi crescenti entro la durata misurata. Verificare che ogni frase e ogni immagine necessaria sia presente. Un’importazione esterna senza firma o ricevuta valida si rifiuta.
4. **Installare in modo atomico.** Rendere disponibile il pacchetto completo solo a verifica conclusa. Interruzione, spazio insufficiente o errore lasciano intatta la revisione precedente. Una copia locale creata con chiave personale resta legata a quell’installazione. Il trasferimento dei mondi firmati dal cloud funziona senza trasferire credenziali.
5. **Riaprire offline.** Verificare integrità e compatibilità in locale. Permettere una partita completa con narrazione e pulsanti senza login, rete, chiavi o crediti. I comandi vocali offline richiedono il modello locale già installato. Una revisione mancante non autorizza rigenerazioni o addebiti.

Il salvataggio esterno al pacchetto fissa identità, revisione, impronta, regole, lingua e avanzamento. Conservare la versione in uso durante un aggiornamento. Il formato attuale `pimpa.oca.v1` resta leggibile nel gioco originale. L’eventuale passaggio al nuovo formato si prova su una copia.

Per una futura partita a distanza, ogni evento di turno usa un numero progressivo, l’identificativo della pedina, l’azione e, per il lancio, il valore del dado già deciso. A parità di regole, stato iniziale ed eventi, due lettori devono ottenere gli stessi turni e posizioni anche con lingue e durate audio diverse. Il trasporto di rete e le stanze condivise restano fuori dalla v1.

## Prove di accettazione da preparare

| Caso | Esito verificabile |
| --- | --- |
| Catalogo nelle quattro lingue | Stesso lancio e stessa casella in entrambe le viste. Plancia, sottotitoli, aiuto, voce ed etichette accessibili nella lingua scelta. Nessuna scritta tagliata su desktop e tablet. |
| Frase tedesca scritta e dettata con voce sintetica | Anteprima tedesca in entrambi i casi. Cambio esplicito in svedese rispettato. Frase ambigua o non supportata ferma la creazione finché manca una scelta. |
| Modello locale assente | La narrazione resta nella lingua scelta. Nessuna richiesta automatica a OpenAI. Il microfono propone il download se disponibile. |
| Casella 29 nelle quattro lingue | Verificare consegna, reazione e slancio sulle parole previste. Pausa, replay, salto e ripresa nelle fasi `landed` e `travel` portano alla 5 una volta sola. |
| File incompleto, lingua mancante, tempo fuori traccia o gesto sconosciuto | Rifiuto prima della pubblicazione con motivo comprensibile all’adulto. Nessun aggiornamento parziale. |
| Immagine alterata, firma assente, ricevuta copiata, percorso esterno o versione futura | Nessuna anteprima, scrittura esterna o sostituzione del mondo valido. |
| Download firmato e creazione desktop con chiave personale | Installare entrambi nei rispettivi flussi, riavviare senza rete né chiavi e finire due partite. Zero richieste esterne e zero nuovi addebiti. |
| Due lettori, italiano e tedesco | Riprodurre la stessa sequenza di azioni e lanci, confrontare dopo ogni turno posizione, giocatore attivo, salti di turno, fase e vincitore. |
