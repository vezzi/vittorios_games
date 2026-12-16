# Architettura di Vittorio’s Games

**Stato al 16 dicembre 2026.** Il gioco italiano descritto nella prima sezione è operativo. Le sezioni successive propongono come costruire due edizioni a partire dallo stesso motore. I vincoli di prodotto sono in [PRODUCT.md](PRODUCT.md), le scelte da confermare in [DECISIONS.md](../DECISIONS.md) e l’ordine dei lavori nella [roadmap](ROADMAP.md).

## Componenti in uso e punti d’ingresso

I riferimenti di riga riguardano la copia di lavoro alla data indicata. [ARCHITECTURE.MD](../ARCHITECTURE.MD) descrive il dettaglio del prototipo.

| Responsabilità | Dove cercare | Comportamento da preservare |
| --- | --- | --- |
| Avvio dal Finder | [index.html](../pimpa/dist/index.html), righe 1–30 | Script differiti in ordine, Three.js e file locali. La cartella `dist` contiene i sorgenti modificabili. |
| Regole | [game.js](../pimpa/dist/game.js), 126–267 | Da 1 a 4 pedine. `roll` riceve il valore del dado, `planMove` stabilisce percorso e destinazione, `move` applica gli effetti una volta. I messaggi oggi includono italiano e nomi. |
| Interazione e ripresa | [app.js](../pimpa/dist/app.js), 108–155, 648–719, 820–863 | Voce, pedine e pulsanti passano da `command`. Il viaggio può riprendere da quattro punti. Partita e nomi sono salvati nel browser per origine. |
| Plancia | [board.js](../pimpa/dist/board.js), 1–73 e [render_board.py](../pimpa/tools/render_board.py), 108–154 | Coordinate condivise con la selezione. Oggi una stampa WebP include testi italiani. La vista compatibile subentra in caso di errore WebGL. |
| Racconto | [stories.js](../pimpa/dist/stories.js), 298–363 e [narrator.js](../pimpa/dist/narrator.js), 44–151 | Tracce MP3 pronte della guida e di 31 scene. Un solo lettore, sintesi di riserva, pausa e replay. Movimento della scena a durata fissa. |
| Acquisizione | [microphone.js](../pimpa/dist/microphone.js), 1–104 e [voice.js](../pimpa/dist/voice.js), 22–39 | Il browser segmenta frasi e annulla risposte vecchie. La pagina statica cerca un riconoscitore italiano locale del browser. |
| Servizio sul Mac | [server.mjs](../pimpa/server.mjs), 31–39 e 53–136, [recognition.mjs](../pimpa/voice/recognition.mjs), 19–52 e 72–120, [local.py](../pimpa/voice/local.py), 12–54 | Server limitato a loopback, Vosk nativo e API facoltativa. Il server segnala le funzioni alla pagina. La risposta di gioco contiene un’azione. |

Il lanciatore attende il tentativo di avvio del modello prima di servire la pagina. La chiave inserita e l’occupazione del riconoscitore vivono a livello di processo. Esporre questo server a più famiglie mescolerebbe lo stato delle richieste. Il servizio ospitato avrà autenticazione e isolamento propri.

## Struttura proposta

Un solo motore gira sul dispositivo. I servizi remoti gestiscono contenuti, accesso e consumi. Nessun lancio o movimento richiede una scrittura nel database remoto.

```text
                Mac / Windows                           Sito
              finestra desktop                    pagina del gioco
                      │                                  │
                      └──────── applicazione comune ─────┘
                                │
             ┌──────────────────┼──────────────────────┐
          regole           presentazione          salvataggi locali
        ed eventi       plancia, scene, audio      e soprannomi
             │                  │
             └─────── lettore World Pack v1 ────────┐
                                                    │
       desktop                                      │      sito
  catalogo, file e modelli locali ◀──── mondo firmato ─── libreria privata
  processo nativo → OpenAI personale               │      servizio Cloud Run
  oppure riconoscimento offline                    │        ├─ accesso adulto
                                                   │        ├─ crediti e pagamenti
            creazione e verifica comuni ───────────┘        └─ OpenAI del gestore
```

La rappresentazione comune comprende regole versionate, contenuti dichiarativi, comandi in lingua, lettore delle scene e controlli di sicurezza. Le due edizioni sostituiscono il destinatario delle richieste e il luogo in cui vengono salvati i mondi.

| Modulo logico proposto | Contratto osservabile | Dipendenze consentite |
| --- | --- | --- |
| Regole | Stato valido e azione ammessa producono eventi ordinati. L’esito del dado entra come dato. | Definizioni di percorso e regole approvate. Nessuna interfaccia, lingua, rete o ora reale |
| Coordinatore di partita | Accetta un solo comando valido per fase. Salva il viaggio e avanza dopo scena o salto. | Regole, archivio locale e adattatori di presentazione |
| Catalogo e lettore | Risolve identità e revisione, verifica manifesti, seleziona variante e risorse installate. | [World Pack v1](WORLD-PACK.md), registro lingue, supporto locale o remoto |
| Presentazione | Italiano, inglese, svedese o tedesco per lo stesso evento. Testi accessibili, animazione e guida usano la medesima destinazione. | Plancia 3D o compatibile, audio, orologio di scena |
| Voce | Ottiene una singola azione del turno. Dettatura di creazione in una sessione separata. | Modello locale o servizio selezionato, dizionario della lingua e microfono |
| Creazione | Da richiesta controllata e confermata produce un candidato verificato. L’adulto decide se conservarlo. | Adattatore di generazione, criteri per età e convalida del pacchetto |
| Servizi dell’edizione | Archivio, credenziali, rete e pagamenti con capacità esplicite. | Processo desktop oppure backend ospitato, mai chiavi nel codice condiviso |

### Confine fra copia familiare e nuovi sorgenti

1. **M01** legge il gioco esistente e fissa gli esiti di riferimento in prove isolate. Non sposta file. I salvataggi reali non diventano dati di prova.
2. **M02–M05** introducono un ingresso sperimentale separato. Proponiamo `src/core/`, `src/player/`, `src/content/` e `tests/` per mantenere visibili i nuovi sorgenti a Harness Builder. I percorsi sono suggerimenti per le schede, oggi non esistono. Estrarre le regole per gradi confrontando gli stessi scenari, senza generare due copie modificabili del motore futuro.
3. **M06–M12** aggiungono adattatori desktop, sito e servizi. I due canali consumano lo stesso pacchetto e le stesse prove di contratto. Nessuno scrive in `pimpa/dist` durante assemblaggio o aggiornamento.
4. **Transizione futura.** Proporre la sostituzione del vecchio ingresso solo dopo verifica di parità, importazione esplicita di una copia della partita e prova di ritorno alla versione precedente. Conservare il riferimento familiare separato dalle risorse destinate alla vendita.

## Data flow · Partita ed eventi

Apertura → validazione del mondo → scelta di variante e lingua → composizione del tavolo → lancio → movimento → scena → eventuale trasferimento → turno successivo o vittoria.

- **Identità.** Il salvataggio contiene versione, identificativo locale, `worldId`, `ageBand`, `revision`, impronta del manifesto, `ruleset`, lingua, posti al tavolo, stato e ultimo numero di evento applicato. Conservare i soprannomi in una mappa separata per posto. Gli avvisi derivano da codici e parametri, senza testo già personalizzato.
- **Comandi.** Ogni azione ha identificativo, posto, sequenza attesa e fase. Il coordinatore scarta duplicati e risposte relative a una fase conclusa. Rifiuta una sequenza futura e rilegge l’ultima istantanea valida. Pausa, aiuto, replay e sottotitoli agiscono sulla presentazione.
- **Esiti.** Esempio di prova con partenza da 26 e lancio 3. Gli eventi logici indicano lancio 3, arrivo 29, destinazione 5 e fine turno. Il lettore mostra 27, 28, 29, consegna, viaggio e arrivo alla 5. Riprendere da `landed` può ripetere una battuta, senza tirare di nuovo o consumare un altro turno.
- **Persistenza.** Aggiornare stato, sequenza e fase di viaggio nella stessa operazione locale. All’avvio validare prima di migrare. In caso di dati incompatibili offrire recupero o nuova partita, senza cancellare l’originale. Le chiavi del prototipo restano separate dal nuovo archivio.
- **Futuro remoto.** La stessa serie di eventi deve dare posizioni e vincitore identici con due lingue e orologi diversi. Un futuro coordinatore remoto potrà assegnare sequenza e risultato del dado. Nessuna stanza, sincronizzazione in rete o chat nella versione pianificata.

## Voce, regia e lingue

**Ascolto del turno.** Il microfono parte con un gesto esplicito. Il rilevatore locale isola una frase. Un identificativo di sessione lega frase, posto, fase e versione del turno. Il riconoscitore restituisce azione o rifiuto. Il coordinatore convalida ancora la fase. Una pausa della pagina, l’uscita, il cambio di motore o la revoca del permesso annullano l’ascolto e invalidano le risposte pendenti.

**Dettatura.** L’area adulta chiude l’ascolto di gioco prima di aprire la dettatura. Rileva la lingua della frase originale senza imporre quella del menu. Chiede conferma quando la scelta è incerta. Rilascia l’audio anche in caso di errore. Un comando di turno non avvia generazioni.

**Narratrice.** Preparare le tracce comuni della guida per lingua e quelle delle scene per revisione del mondo. Usare battute complete, riferimenti neutri e un profilo vocale coerente. Il lettore usa gli istanti della traccia effettiva. Se manca l’audio, usa i tempi dichiarati e i sottotitoli. Consentire una voce di riserva locale solo nella lingua compatibile. Rendere distinguibile in diagnostica l’uso della traccia originale, della sintesi o del solo testo.

**Regia.** Il motore dispone di pose, gesti articolati e punti di contatto. Il pacchetto sceglie attori, oggetti e tempi. L’IA non scrive animazioni eseguibili. Il [caso della caramella](WORLD-PACK.md#esempio-di-regia-per-la-casella-29) definisce l’esperimento di riferimento. Provare almeno una consegna, un incontro senza oggetto e uno spostamento prima di applicare il repertorio all’intero catalogo.

## Desktop e gestione dei modelli

La finestra mostra il tavolo subito. Il processo locale espone solo operazioni nominate per elenco, installazione, rimozione, riconoscimento e creazione. Distribuire i componenti necessari con l’app. Prima di scegliere la tecnologia verificare su entrambi i sistemi accesso al microfono, audio, grafica, tempi di avvio e chiusura dei processi.

| Stato per lingua | Azione visibile | Effetto |
| --- | --- | --- |
| Disponibile da scaricare | Mostra dimensioni e posizione, scarica | Scarica in una zona temporanea, con avanzamento e annullamento |
| In verifica | Attendi o annulla | Verifica versione, origine, impronta, spazio e apertura di prova senza usare il microfono |
| Installato | Usa, prova, mostra cartella o rimuovi | Attiva solo la revisione completa. Rimozione del modello indipendente da mondi e partite |
| Assente o errore | Riprova o prosegui a pulsanti | Ripristina la versione funzionante dopo un aggiornamento fallito. Nessuna attivazione automatica della rete |

La cache attuale è `~/Library/Caches/GiocoOca/it-0.22-0.3.44/`. Nel desktop proporre una cartella per utente in Application Support su macOS e LocalAppData su Windows. Distinguere modelli, mondi e partite. Riconoscere la cache esistente dopo verifica di compatibilità, senza spostarla o cancellarla. La rimozione del nuovo modello non deve disattivare il lanciatore originale.

**Chiave personale.** L’adulto la configura tramite il processo nativo. Per impostazione iniziale vive nella sessione. L’eventuale memorizzazione richiede scelta esplicita e portachiavi del sistema. Il processo comunica direttamente con OpenAI. Il sito, il pacchetto, il motore JavaScript e il gestore dei crediti non ricevono la chiave. Una prova con chiave fittizia deve coprire anche errori, crash e rimozione.

## Creazione comune e consegna

1. Rilevare lingua e fascia. Controllare i dati identificativi e la richiesta secondo [CONTENT-SAFETY.md](CONTENT-SAFETY.md). Mostrare un riepilogo, il pagante e il costo o la stima disponibile. La dettatura online può già comportare consumo e va indicata prima di ascoltare.
2. Scegliere una famiglia di regole consentita. Il generatore riempie ruoli narrativi e illustrazioni. Il motore aggiunge etichette, numeri e indicazioni di gioco. Controllare copione e destinazioni prima di richiedere media.
3. Generare e controllare immagini, narrazione, gesti e combinazioni in un’area temporanea isolata. Verificare che ogni percorso termini, che i riferimenti esistano e che ogni lingua dichiarata sia completa.
4. Mostrare l’anteprima verificata all’adulto. Se approva, associare la decisione ai byte precisi del manifesto. Firmare il mondo ospitato oppure emettere una ricevuta locale per la generazione personale. Pubblicare nella sola libreria prevista.
5. Se annullato, respinto o non verificabile, ritirare il candidato e liberare la prenotazione gestita dal sito. Sulla chiave personale eventuali chiamate già eseguite dal fornitore possono restare a carico dell’adulto.

Persistono stato tecnico e identificativo del lavoro, mai prompt originale, parlato o trascrizione. La generazione iniziale usa la richiesta in memoria per ottenere un piano depurato. Se il processo si arresta prima, l’adulto deve riformulare. I passaggi successivi possono ripartire da risorse già controllate in deposito temporaneo privato, con scadenza e pulizia anche dopo un arresto. Definire durata e volumi massimi prima di M07. Il [contratto del pacchetto](WORLD-PACK.md) disciplina installazione atomica e rollback.

## Servizio ospitato e dati

Proposta da confrontare con il budget in M09. Riprendere da TiroFori e Brandwhisper accesso adulto, verifica della sessione lato server, isolamento dei dati, notifiche di pagamento e verifiche di distribuzione. Tenere separati account, archivi e credenziali dei prodotti.

- **Sito.** Pubblicare il gioco e gli asset pubblici versionati su hosting statico. Per il prototipo basta un servizio Cloud Run a richieste, con minimo zero, per sessioni, API del gioco e operazioni private. Se i lavori multimediali superano la durata praticabile, separare un esecutore a consumo con soli identificativi di lavoro in coda.
- **Accesso.** Proposta di autenticazione gestita per l’adulto. Il servizio deriva il proprietario dalla sessione validata e ricontrolla l’accesso per ogni operazione, inclusi file e miniature. Richiedere nuova conferma dell’adulto per generazioni e acquisti. La chiave del gestore resta in un servizio di custodia dei segreti.
- **Dati.** Proposta di Firestore per piccoli documenti transazionali e Cloud Storage privato per media. I file definitivi appartengono a una revisione immutabile. Un collegamento temporaneo per scaricare è emesso dopo il controllo del proprietario. Escludere risposte personali e audio dalla cache condivisa.

| Record logico | Dati minimi | Invariante |
| --- | --- | --- |
| Account | Identità dell’adulto, stato, lingua dei menu | Nessuna tabella di bambini, interessi o date di nascita |
| Libreria | Proprietario, terna del mondo, impronta, posizione oggetto, stato | Solo versioni approvate e consegnate. Eliminare una copia cloud non ritira copie offline |
| Lavoro | Proprietario, operazione, fase, revisione criteri, scadenza, riferimento prenotazione | Il testo originale non finisce in coda. Un lavoro terminale non genera nuove chiamate |
| Saldo e movimenti | Proprietario, voce o creazione, quantità intera, unità e tariffa versionate, stato, identificativo operazione | Nessun saldo disponibile negativo. Rettifiche associate al movimento originale |
| Evento di pagamento | Fornitore, identificativo univoco, ordine, valuta, importo e stato verificati | Un pagamento finanzia un ordine una volta. I dati della carta rimangono presso il fornitore |

### Operazioni proposte per il sito

| Operazione | Ingresso e controllo | Esito |
| --- | --- | --- |
| Leggi catalogo o libreria | Lingua e sessione adulta per dati privati | Solo titoli disponibili e autorizzati |
| Trascrivi comando | Sessione, identificativo univoco, fase, lingua, segmento entro limite, saldo | Azione o rifiuto, disponibilità residua. Scartare l’audio e il testo anche su errore |
| Crea e controlla lavoro | Adulto, richiesta temporanea, preventivo, lingua, regole, fascia e conferma | Identificativo, stato sintetico e anteprima solo dopo i controlli |
| Accetta, rifiuta o annulla | Proprietario, identificativo e versione attesa | Consegna o scarto una sola volta. Rileggere lo stato dopo risposta persa |
| Esporta | Proprietario e revisione già consegnata | Archivio firmato. Ripetere il download non genera né addebita |
| Ricarica | Ordine creato dal server. Convalida della notifica firmata e dell’importo | Aggiornamento atomico del solo saldo acquistato. Nessun credito dal solo ritorno del browser |

### Crediti, errori e ripresa

Per ogni operazione il server associa un identificativo stabile al proprietario e al tipo di richiesta. Una ripetizione restituisce lo stato esistente. Rifiutare il riuso incompatibile. In transazione riservare il massimo consentito dal preventivo, poi chiamare il fornitore fuori dalla transazione. Una scadenza riconcilia operazioni sospese con lo stato effettivo della consegna. A risultato incerto evitare un secondo invio automatico.

- **Creazione.** Scrivere prima l’oggetto verificato in un’area privata. Dopo approvazione, rendere visibili riferimento in libreria, stato consegnato e addebito nella stessa transazione. Se fallisce, riprendere la conferma o rilasciare e rimuovere l’oggetto orfano.
- **Voce.** Contare unità del segmento effettivamente elaborato secondo il tariffario mostrato. Come ipotesi, addebitare la trascrizione riuscita anche senza azione valida, rilasciare su errore tecnico e misurare separatamente il costo assorbito dal gestore. Esaurimento e ricarica non attivano mai il microfono.
- **Protezione dei costi.** Limiti su dimensione e durata delle richieste, lavori concorrenti per adulto, frequenza, volume massimo di asset e spesa complessiva. In caso di anomalia sospendere nuova generazione e voce remota. Conservare i comandi manuali e la lettura delle partite.

### Budget da provare prima di distribuire

Obiettivo di esercizio pilota circa 20 € al mese, API escluse. Esempio in dollari a listino prima delle franchigie, senza promettere il costo finale. Calcolare separatamente mesi e regione di fatturazione, valuta, imposte e servizi condivisi.

| Voce illustrativa | Ipotesi mensile | Stima |
| --- | --- | ---: |
| [Cloud Run](https://cloud.google.com/run/pricing) a richieste | 50.000 richieste, 50.000 secondi attivi a 1 vCPU e 0,5 GiB, senza sovrapposizione | 1,28 USD |
| [Firebase Hosting](https://firebase.google.com/pricing) | 20 GB di traffico statico a 0,15 USD/GB | 3,00 USD |
| Subtotale dei due elementi | Prima di database, file privati e altri costi | 4,28 USD |

Moltiplicando per dieci entrambi i volumi, il subtotale a tariffe lineari è circa 42,83 USD. Ricalcolare con [franchigie Firestore](https://cloud.google.com/firestore/pricing), letture e scritture, dimensione e download dei mondi, coda, identità, copie di sicurezza, log, monitoraggio, trasferimenti e imposte. Misurare i byte per mondo e i caricamenti ripetuti. Stimare separatamente minuti vocali, creazione, tentativi falliti e pagamenti. Registrare data e cambio usato prima del confronto in euro. La verifica del budget richiede simulazione e, in seguito, osservazione della fattura reale.

## Condizioni per uscire dal prototipo

Le prove pianificate usano fornitori simulati, pagamenti fittizi e materiale di prova non personale. Prima di qualsiasi apertura esterna verificare trattamento dei dati dei minori, impostazioni dei fornitori per ogni canale, licenze di modelli, personaggi, voci e illustrazioni, sicurezza dei pacchetti, assistenza e cancellazione. M13 produce un rapporto con lacune esplicite. La distribuzione richiede una decisione successiva.
