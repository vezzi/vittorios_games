# Architettura

## Il gioco oggi

Il gioco dell’oca di Pimpa è una pagina web per 1–4 giocatori sullo stesso schermo. [`pimpa/dist`](pimpa/dist) contiene la versione giocabile e i file JavaScript da modificare. Il gioco si prova aprendo [`index.html`](pimpa/dist/index.html) dal Finder o tramite un server HTTP locale. Per il riconoscimento con modello, [Gioca a voce.command](Gioca%20a%20voce.command) avvia [il server Node](pimpa/server.mjs) su 127.0.0.1 e apre il tavolo. La pagina carica gli script in ordine con `defer` e usa il motore Three.js incluso nel repository.

| File | Responsabilità |
| --- | --- |
| [`index.html`](pimpa/dist/index.html) e [`style.css`](pimpa/dist/style.css) | Plancia, pannello del turno, pulsanti, finestre di gioco e annunci accessibili. |
| [`game.js`](pimpa/dist/game.js) | Personaggi, caselle, percorso, regole, stato e validazione delle partite salvate. Le fasi sono `roll`, `move` e `won`. |
| [`app.js`](pimpa/dist/app.js) | Collega interfaccia, regole, plancia e scene. Gestisce il turno, i salvataggi e l’esecuzione di `command(action)`. |
| [`board.js`](pimpa/dist/board.js) | Deriva la geometria dalla disposizione delle caselle in `game.js`, identifica la casella toccata e associa le illustrazioni. |
| [`table3d.js`](pimpa/dist/table3d.js) e [`table-compatible.js`](pimpa/dist/table-compatible.js) | Presentano lo stesso tavolo con WebGL e con una vista compatibile se WebGL fallisce. Usano le azioni fornite da `app.js` per clic su dado, pedina e caselle. |
| [`stories.js`](pimpa/dist/stories.js) | Mostra le scene di arrivo, con animazioni, pausa, replay e audio italiano da [`assets/voce`](pimpa/dist/assets/voce). |
| [`narrator.js`](pimpa/dist/narrator.js) | Compone gli inviti del turno e riproduce le [battute della guida](pimpa/dist/assets/voce/guida) e le 31 scene con un solo lettore. Gestisce interruzioni, pausa e sintesi italiana di riserva. |
| [`voice.js`](pimpa/dist/voice.js) | Gestisce le fasi di ascolto, le scadenze, la sintesi e il riconoscitore locale del browser nella versione statica. |
| [`italian.js`](pimpa/dist/italian.js) | Condivide lingua, frasi, varianti, negazioni e indicazioni per i modelli tra browser e Node. |
| [`microphone.js`](pimpa/dist/microphone.js) e [`voice-worklet.js`](pimpa/dist/voice-worklet.js) | Acquisiscono audio mono, lo convertono in PCM a 16 kHz e isolano le frasi. |
| [`voice-settings.js`](pimpa/dist/voice-settings.js) e [`pronunciation.js`](pimpa/dist/pronunciation.js) | Scelta del modello, prova del microfono e confronto acustico di due esempi per parola. |
| [`server.mjs`](pimpa/server.mjs), [`recognition.mjs`](pimpa/voice/recognition.mjs) e [`local.py`](pimpa/voice/local.py) | Pagina locale, richieste di riconoscimento, processo Vosk residente e client dell’API di trascrizione. |
| [`render_board.py`](pimpa/tools/render_board.py) | Rigenera la stampa della plancia e le texture WebGL usate all’apertura dal Finder. È uno strumento di sviluppo. |

## Turni e salvataggi

1. Il pulsante del turno e i tocchi sul dado passano da `command("roll")`. L’app genera il valore, aggiorna e salva la partita, poi fa rotolare il dado. Al termine del lancio il gioco attende il movimento.
2. `command("move")` usa il percorso calcolato da `game.js` e mostra il movimento, le scene di arrivo e gli eventuali spostamenti aggiuntivi. `app.js` salva i progressi tramite `journey` (`walk`, `landed`, `travel`, `target`) e riprende un viaggio interrotto all’avvio. Le regole di arrivo si applicano una sola volta, al termine della sequenza.
3. `command()` verifica la fase corrente e impedisce richieste concorrenti mentre l’app è occupata. La stessa funzione alimenta `window.PimpaControls.roll()` e `.move()`.

`localStorage` conserva la partita in `pimpa.oca.v1` e l’impostazione audio in `pimpa.suono`. La partita ripresa dipende dal browser e dall’indirizzo usati per aprire il gioco. I salvataggi precedenti all’introduzione di `journey` sono ancora validi.

## Voce del gioco

L’audio è attivo al primo avvio. Il primo gesto prepara il lettore condiviso. **Gioca a voce** riattiva l’audio e aspetta che il microfono sia pronto prima di suggerire la prima parola. **Ascolta la narratrice** riproduce una battuta senza acquisire audio. Il server supporta la lettura parziale degli MP3. Se un file manca o non parte entro 2,4 secondi, il lettore prova la sintesi italiana del dispositivo.

Ogni nuova indicazione interrompe la precedente. Durante i suggerimenti, il conteggio e le prove, la fase di ascolto è nulla fino a 140 ms dopo la fine dell’audio. Le scene restano interrompibili con «ancora» e riascoltabili con «ripeti». `stories.js` attende la fine della battuta prima di programmare la chiusura. Un cambio di scena o un replay invalida gli eventi audio precedenti.

## Comandi vocali

Il giocatore abilita **Gioca a voce** dalla configurazione o dal pannello del turno. Il server segnala alla pagina la disponibilità delle funzioni vocali tramite un elemento `meta`. La pagina statica conserva il percorso Web Speech solo se il browser dichiara disponibile l’italiano sul dispositivo.

1. L’AudioWorklet produce blocchi da 20 ms. Il rilevatore adatta la soglia al rumore, conserva l’attacco della parola, attende 400 ms di pausa e scarta i suoni troppo brevi o continui. Ciascuna richiesta contiene al massimo 4,6 secondi di PCM. Durante gli spostamenti non si formano comandi.
2. Il server accetta una frase per volta dalla propria origine. In locale Vosk usa un vocabolario italiano che comprende comandi, negazioni e distrattori. Per le frasi brevi la velocità di lettura viene ridotta all’85%. In modalità API il server costruisce un WAV in memoria per `gpt-transcribe`, con lingua e suggerimenti della fase. In caso di errore prova Vosk e segnala il cambio alla pagina.
3. La risposta contiene l’azione e gli indicatori di rifiuto o ripiego. Se il modello non ha riconosciuto una frase e non ci sono negazioni o comandi incompatibili, il browser può confrontare la pronuncia con i due esempi tramite allineamento temporale dinamico (DTW) degli spettri. Le prove e gli esempi non modificano la partita.
4. `app.js` inoltra lancio e movimento a `command()`. «Ancora» o «continua» chiudono la scena corrente e lasciano proseguire `playJourney()`. Il cambio di fase scarta il segmento corrente e annulla eventuali risposte in arrivo. La chiusura ferma tracce, processore audio e richieste.

Per aggiungere una lingua, fornisci un pacchetto come `italian.js` con `locale`, codice API, grammatica, regole di interpretazione e messaggi. Selezionalo sia nel browser sia nel server e aggiungi il relativo modello Vosk con hash verificato in `local.py` e una cartella cache distinta. Le azioni `roll`, `move`, `continue`, `repeat`, `stop`, `yes` e `no` rimangono invariate. Traduci anche i testi, le tracce delle scene e della guida e la lingua della sintesi di riserva in `narrator.js`.

Con il server vocale, dopo 12 secondi di attesa il gioco può suggerire una sola volta la parola attesa se la stanza è silenziosa. Questo suggerimento, gli errori di riconoscimento e i riavvii del servizio non rinnovano la scadenza. Dopo 30 secondi senza una frase di gioco, il controller interrompe il riconoscimento e la narratrice chiede se continuare. Al termine della domanda apre una finestra di dieci secondi per la risposta. «Sì» ripristina i comandi. «No» o la scadenza disattivano la modalità e avviano l’annuncio di chiusura. Con l’altoparlante spento lo scambio resta visibile a schermo.

La modalità resta in memoria durante turni, animazioni e scene. L’uscita dalla scheda, l’apertura di una finestra di configurazione o consultazione e la vittoria disattivano il microfono. Il [piano Parla](docs/plans/PARLA.md) e la [guida ai test](docs/TESTING.md) descrivono le verifiche.
