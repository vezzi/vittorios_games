# Guida ai test

## Suite del gioco

Esegui questo comando dalla cartella principale con Node.js.

```sh
node --test pimpa/tests/*.test.cjs
```

[`journey.test.cjs`](../pimpa/tests/journey.test.cjs) controlla la coerenza tra percorso, selezione e scene, la presenza degli asset, i collegamenti tra caselle, la ripresa del viaggio in ogni fase e gli effetti speciali. Lo stesso comando esegue [`voice.test.cjs`](../pimpa/tests/voice.test.cjs). Entrambi funzionano senza browser o server locale.

## Test automatici dei comandi vocali

Il riconoscitore, la sintesi vocale e l’orologio simulati permettono di provare le frasi, le varianti, i risultati intermedi e duplicati, i riavvii del servizio, il permesso negato e gli eventi tardivi. La suite verifica le scadenze esatte a 30 e 10 secondi, l’isolamento della domanda dall’ascolto e la chiusura anche se il browser non segnala la fine della sintesi.

Per provare una partita completa nel browser, servi la cartella `pimpa` (ad esempio con `python3 -m http.server 8767 --bind 127.0.0.1 --directory pimpa` su una porta libera) e apri [la prova a due giocatori](http://127.0.0.1:8767/tests/voice-game.html). Il test usa un microfono simulato e un salvataggio in memoria. Sceglie la modalità in configurazione e verifica sette turni, due doppi arrivi e la chiusura del microfono alla vittoria. Spegni il server al termine.

## Prova sul Mac

Per la verifica sul browser usa l’avvio locale descritto nel [README](../README.md#avvio-con-un-server-locale). Prima di avviare il server di prova, controlla la porta con `lsof -nP -iTCP:8766 -sTCP:LISTEN`. Se è già in uso, scegli una porta libera e usa lo stesso numero nei comandi e nell’indirizzo del browser. Al termine premi **Ctrl+C** nel terminale del server di prova, anche in caso di test fallito, e ripeti il controllo sulla porta scelta per confermare che sia spento.

Per la regressione del gioco, apri anche `pimpa/dist/index.html` dal Finder. Lancia dal pulsante e dal dado, muovi dal pulsante e dalla pedina e verifica che si apra la scena. Prova con l’audio italiano, ricarica una partita durante un viaggio e verifica che il turno venga completato una volta sola. Dal Finder prova anche senza connessione.

## Prove di gioco con il microfono

Usa il microfono effettivo del Mac e osserva l’indicatore del browser o di macOS oltre al messaggio nella pagina.

| Prova | Cosa osservare |
| --- | --- |
| Gioca un turno senza attivare **Gioca a voce** | Il microfono resta spento. |
| Seleziona **Gioca a voce** nella configurazione e inizia una partita con due giocatori | Dopo il permesso, «tira il dado» lancia e «muoviti» muove. «Continua» chiude la scena. Completa il turno successivo senza toccare il computer. |
| Prova «lancia il dado», «muovi», «avanza» e «vai avanti» | Ogni comando valido esegue l’azione corrispondente una volta sola. Durante le animazioni le regole del turno continuano ad applicarsi. |
| Atterra su una casella con uno spostamento aggiuntivo | «Continua» chiude ciascuna scena. La pedina arriva a destinazione e si applica l’effetto una volta sola. |
| Lascia trascorrere 30 secondi senza frasi di gioco, poi rispondi «sì» | Si sente «Vuoi continuare a giocare?» anche con i suoni disattivati. La risposta entro dieci secondi riattiva i comandi. |
| Ripeti con «no», poi ripeti in silenzio | Si sente «Chiudo il microfono». L’indicatore si spegne e puoi riattivare la voce nello stesso turno. |
| Spegni la modalità dal pannello, apri le regole, cambia scheda o raggiungi la vittoria | L’ascolto termina. Verifica l’indicatore del microfono anche dopo il ritorno alla partita. |
| Nega il permesso o usa un browser privo di riconoscimento | Il gioco indica come continuare con i pulsanti. Ripeti l’apertura dal Finder e verifica anche la modalità offline se il riconoscimento locale è disponibile. |
