# Comandi vocali a mani libere

Il giocatore seleziona **Gioca a voce** durante la configurazione o dal pannello del turno. L’ascolto accompagna tutti i giocatori fino alla vittoria. La [guida al gioco](../../README.md#comandi-vocali) elenca le frasi utilizzabili.

## Riconoscimento con modello

La versione per Mac parte da **Gioca a voce.command** e usa Vosk in italiano. Le tre parole più brevi sono «dado», «vai» e «ancora». In **Prova voce** si può provare una parola o insegnarne la pronuncia con due esempi temporanei. L’alternativa API OpenAI richiede attivazione esplicita nella pagina.

## Verifiche

- Una sola attivazione permette di completare lancio, movimento, scene e cambio turno. «Continua» permette anche di passare dalla prima scena di uno spostamento speciale alla successiva.
- Le conversazioni estranee e i riavvii del riconoscitore lasciano decorrere i 30 secondi di inattività. Una frase di gioco rinnova il tempo. Solo le azioni previste dalla fase corrente modificano la partita.
- Dopo la domanda parlata «Vuoi continuare a giocare?» ci sono dieci secondi per dire «sì». Un «no» o la scadenza chiudono il microfono con un annuncio.
- Disattivazione, cambio scheda, vittoria o permesso negato impediscono ai vecchi risultati di riavviare l’ascolto.

La [guida ai test](../TESTING.md) descrive le prove automatiche e le prove con il microfono del Mac.

La suite Node e la prova con Vosk sul Mac hanno superato le verifiche di comandi, conversazione estranea e narrazione. Nel browser integrato di Codex un flusso audio sintetico italiano ha attraversato AudioWorklet, rilevatore delle frasi e modello reale. Ha completato la prova di pronuncia e due turni, con spegnimento del microfono simulato durante la seconda scena. La prova separata con Web Speech simulato ha completato sette turni e nove scene fino alla vittoria. Restano da verificare la voce di Vittorio con il microfono fisico e una chiamata API reale.

## Storico della prima versione a pulsante

- **Verifica iniziale.** La suite di partenza passa con 4 test. Su macOS 15.7.2, Chrome 158.0.8127.38 ha caricato il gioco con apertura via `file:` ed esposto la Web Speech API su `127.0.0.1`. Per `it-IT` il browser ha riportato `downloadable` per il riconoscimento sul dispositivo. Con un microfono simulato, la sessione di prova ha acquisito audio dopo il clic e si è chiusa in risposta ad `abort()` a quattro secondi.
- **Primo permesso.** In Chrome senza interfaccia, senza permesso precaricato, la prova termina subito con `not-allowed`. Impostare il permesso dopo la scadenza non ha riattivato la sessione. La finestra di permesso con microfono fisico resta da provare secondo la [guida ai test](../TESTING.md).
- **Suite finale.** `node --test pimpa/tests/*.test.cjs` passa con 13 test. In Chrome 158 su `127.0.0.1`, i risultati vocali simulati hanno verificato le due azioni, la tastiera, l’annullamento, la scadenza e il recupero di un viaggio salvato. Con apertura via `file:` e rete disattivata, partita e narrazione hanno funzionato con l’API vocale assente.
- **Riconoscimento nativo.** In Chrome senza interfaccia e con audio italiano preregistrato inviato al microfono simulato, il browser ha aperto e chiuso l’acquisizione per entrambi i tentativi. Le trascrizioni non sono arrivate entro quattro secondi.
- **Prova dal vivo.** Con il gioco aperto da indirizzo locale, entrambi i comandi vocali hanno funzionato con il microfono del Mac. In una prova senza parlare, l’indicatore si è spento dopo circa quattro secondi.
