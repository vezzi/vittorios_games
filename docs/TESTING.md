# Guida ai test

Usa esempi sintetici, fornitori simulati e salvataggi isolati. Evita credenziali reali, invio di voce infantile e sovrascrittura delle partite di famiglia. Chiudi sempre i server avviati per le prove, anche in caso di errore, e verifica che le rispettive porte siano libere.

Per le anteprime locali usa il browser integrato di Codex. Per Playwright autonomo usa Chromium Headless Shell della versione corrispondente. Se manca, esegui le prove possibili nel browser integrato e indica le restanti come non eseguite. Avvia Google Chrome o Chrome for Testing solo su richiesta esplicita, anche senza interfaccia.

## Suite del gioco

Esegui questo comando dalla cartella principale con Node.js.

```sh
node --test pimpa/tests/*.test.cjs
```

[`journey.test.cjs`](../pimpa/tests/journey.test.cjs) controlla la coerenza tra percorso, selezione e scene, la presenza degli asset, i collegamenti tra caselle, la ripresa del viaggio in ogni fase e gli effetti speciali. Lo stesso comando esegue [`voice.test.cjs`](../pimpa/tests/voice.test.cjs). [`recognition.test.cjs`](../pimpa/tests/recognition.test.cjs) verifica grammatica, conversione a 16 kHz, separazione delle frasi, esempi di pronuncia, isolamento del server e API simulata. La suite non apre il microfono, non contatta OpenAI e non richiede un server in ascolto.

### Prova audio con il modello reale sul Mac

Dopo aver avviato **Gioca a voce.command** almeno una volta per installare il modello, esegui il comando seguente con la voce italiana Alice di macOS e FFmpeg disponibili.

```sh
node pimpa/tests/voice-audio.mjs
```

La prova genera frasi con `say` in una cartella temporanea, esegue il riconoscimento a due velocità, verifica «aiuto», «ripeti», «basta», le negazioni e le conversazioni estranee e prova gli esempi personali. Riproduce inoltre i 31 MP3 nel rilevatore per verificare che la narrazione non comandi il gioco. Gli esempi sono sintetici. Per valutare la pronuncia di un bambino serve una prova con lui.

## Test automatici dei comandi vocali

[`narrator.test.cjs`](../pimpa/tests/narrator.test.cjs) verifica le battute dei giocatori, i risultati del dado, il conteggio, gli eventi tardivi, la pausa, la voce di riserva, il filtro dell’eco, la scadenza del microfono e le richieste parziali degli MP3.

Il riconoscitore, la sintesi vocale e l’orologio simulati permettono di provare le frasi, le varianti, i risultati intermedi e duplicati, i riavvii del servizio, il permesso negato e gli eventi tardivi. La suite verifica le scadenze esatte a 30 e 10 secondi, l’isolamento della domanda dall’ascolto e la chiusura anche se il browser non segnala la fine della sintesi.

Per provare una partita completa nel browser, servi la cartella `pimpa` (ad esempio con `python3 -m http.server 8767 --bind 127.0.0.1 --directory pimpa` su una porta libera) e apri [la prova a due giocatori](http://127.0.0.1:8767/tests/voice-game.html). Il test parte da un salvataggio in memoria con l’audio spento. Simula microfono e lettore, riproduce l’eco dei comandi e verifica il saluto, «aiuto», «ripeti», sette turni, due doppi arrivi e la chiusura del microfono alla vittoria. Spegni il server al termine.

La prova a due riprende una partita dell’edizione a quattro pedine. Aprendo **Nuova partita** controlla che i nomi già scelti siano presenti, che il salvataggio resti intatto e che il limite indicato sia 6, con Armando e Rosita tra le scelte.

Il server statico può riutilizzare i file della versione precedente. Quando aggiorni insieme più componenti, cambia il suffisso `?v=` in [index.html](../pimpa/dist/index.html) e nei relativi caricamenti di texture, audio e prove. Verifica la nuova partita sullo stesso indirizzo usato prima dell’aggiornamento, senza cancellare i dati del browser.

### Sei giocatori e caselle di ritorno

Con lo stesso server di prova, apri [la partita a sei](http://127.0.0.1:8767/tests/roster-game.html) e ripeti con [la vista compatibile](http://127.0.0.1:8767/tests/roster-game.html?compat). La prova usa un salvataggio in memoria e l’audio spento. Controlla i ritorni di Armando, Rosita e Pimpa, la pausa, il replay, il turno perso sulla ragnatela e il passaggio da sei giocatori a uno e di nuovo a sei.

Per ascoltare le registrazioni, apri [la prova manuale](http://127.0.0.1:8767/tests/roster-game.html?manual), accendi l’audio e gioca tre turni. Il dado dà sempre 1. Le pedine partono subito prima delle caselle 16, 20 e 29. Controlla che la freccia indichi rispettivamente 12, 11 e 5. Spegni il server alla fine.

## Prova sul Mac

Per la verifica sul browser usa [il server vocale](../README.md#per-giocare-a-voce-sul-mac) con `node pimpa/server.mjs`. Prima di avviare il server di prova, controlla la porta con `lsof -nP -iTCP:8776 -sTCP:LISTEN`. Se è già in uso, scegli una porta libera e usa lo stesso numero nei comandi e nell’indirizzo del browser. Al termine premi **Ctrl+C** nel terminale del server di prova, anche in caso di test fallito, e ripeti il controllo sulla porta scelta per confermare che sia spento.

Per la regressione del gioco, apri anche `pimpa/dist/index.html` dal Finder. Lancia dal pulsante e dal dado, muovi dal pulsante e dalla pedina e verifica che si apra la scena. Prova con l’audio italiano, ricarica una partita durante un viaggio e verifica che il turno venga completato una volta sola. Dal Finder prova anche senza connessione.

## Prove di gioco con il microfono

Usa il microfono effettivo del Mac e osserva l’indicatore del browser o di macOS oltre al messaggio nella pagina.

| Prova | Cosa osservare |
| --- | --- |
| Disattiva l’altoparlante e scegli **Prova voce → Ascolta la narratrice** | Si sente «Eccomi! Mi senti?» senza richiesta di accesso al microfono. |
| Inizia con il primo giocatore chiamato Vittorio e **Gioca a voce** selezionato | La narratrice lo saluta per nome. Dopo il suggerimento aspetta in silenzio per 12 secondi. Il gioco ripete l’indicazione una volta senza lanciare il dado da solo. |
| Di’ «aiuto», «dado» e poi «vai», aspettando la fine di ogni suggerimento | Si sentono la parola attesa, il risultato, il conteggio e la storia. Con «ripeti» la storia ricomincia. «Basta» chiude il microfono. |
| Apri **Prova voce** e prova **Dado**, **Vai** e **Ancora** | La barra reagisce alla voce e le pedine restano al loro posto. Con **Impara la voce** attendi l’invito prima della seconda ripetizione. Prova anche **Cancella esempi**. |
| Usa **Sul Mac** a rete scollegata, dopo il primo avvio | I comandi funzionano ancora. Prova anche «vai vai» e una negazione. |
| Apri **API OpenAI** senza attivarla | Nessun invio al servizio. Per l’integrazione reale usa solo audio di prova autorizzato e un progetto con Zero Data Retention. Interrompi la rete e verifica il ritorno al modello sul Mac. |
| Gioca un turno senza attivare **Gioca a voce** | Il microfono resta spento. |
| Seleziona **Gioca a voce** nella configurazione e inizia una partita con due giocatori | Dopo il permesso, «tira il dado» lancia e «muoviti» muove. «Continua» chiude la scena. Completa il turno successivo senza toccare il computer. |
| Prova «lancia il dado», «muovi», «avanza» e «vai avanti» | Ogni comando valido esegue l’azione corrispondente una volta sola. Durante le animazioni le regole del turno continuano ad applicarsi. |
| Atterra su una casella con uno spostamento aggiuntivo | «Continua» chiude ciascuna scena. La pedina arriva a destinazione e si applica l’effetto una volta sola. |
| Lascia trascorrere 30 secondi senza frasi di gioco, poi rispondi «sì» | Si sente «Vuoi continuare a giocare?». Con l’altoparlante disattivato la domanda compare solo a schermo. La risposta entro dieci secondi riattiva i comandi. |
| Ripeti con «no», poi ripeti in silenzio | Si sente «Chiudo il microfono». L’indicatore si spegne e puoi riattivare la voce nello stesso turno. |
| Spegni la modalità dal pannello, apri le regole, cambia scheda o raggiungi la vittoria | L’ascolto termina. Verifica l’indicatore del microfono anche dopo il ritorno alla partita. |
| Nega il permesso o usa un browser privo di riconoscimento | Il gioco indica come continuare con i pulsanti. Ripeti l’apertura dal Finder e verifica anche la modalità offline se il riconoscimento locale è disponibile. |
