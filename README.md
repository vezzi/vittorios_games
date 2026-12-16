# vittorios_games

Giochi per Vittorio.

## Overview · Il gioco di oggi e il progetto

Per giocare oggi segui le istruzioni qui sotto. Il prototipo italiano resta utilizzabile dal Finder e con il lanciatore vocale. Per pianificare la piattaforma multilingue apri la [roadmap](docs/ROADMAP.md) e la [guida per Harness Builder](docs/BOOTSTRAP.md). Le edizioni desktop e cloud descritte nel piano sono in progettazione.

## Il gioco dell’oca di Pimpa

Un gioco da tavolo in 3D per 1–4 persone sullo stesso schermo. La plancia illustrata segue il percorso del gioco di famiglia. Ogni arrivo apre una breve scena con la pedina di chi gioca. Il codice del gioco, il motore 3D, i caratteri e le immagini sono tutti nella cartella [pimpa/dist](pimpa/dist). Puoi giocare sul Mac anche senza connessione o account ChatGPT.

### Per giocare a voce sul Mac

1. Nel Finder fai doppio clic su [**Gioca a voce.command**](Gioca%20a%20voce.command). Lascia aperto il Terminale. Si apre [il tavolo con la voce](http://127.0.0.1:8776/).
2. Premi **Gioca a voce** e consenti il microfono. Anche se avevi spento l’audio, la narratrice ti saluta quando il microfono è pronto. Il gioco parte con **Sul Mac** e riconosce l’italiano senza inviare audio a internet.
3. Aspetta che la narratrice finisca il suggerimento. Di’ **«dado»**, ascolta il risultato e di’ **«vai»**. La voce conta i passi e racconta la scena. Per proseguire subito di’ **«ancora»**. Altrimenti la partita prosegue da sola.
4. Alla fine premi **Ctrl+C** nel Terminale per spegnere il server.

Servono Node.js 22 o successivo e Python 3. Al primo avvio il programma scarica circa 56 MB nella cache del Mac e verifica i file. In seguito il modello funziona offline finché la cache rimane disponibile. Dal Terminale puoi anche usare `node pimpa/server.mjs` e aprire l’indirizzo indicato. Se la porta è occupata, usa ad esempio `PORT=8778 node pimpa/server.mjs`.

**Per sentire la voce senza aprire il microfono**, scegli **Prova voce → Ascolta la narratrice**. L’audio è incluso nel gioco. Se aggiorni il gioco mentre è aperto, premi **Ctrl+C** nel suo Terminale e riapri **Gioca a voce.command** per caricare anche le nuove parole.

### Avvio statico con un doppio clic

Nel Finder apri la cartella `pimpa`, poi `dist`, e fai doppio clic su **index.html**. Si aprirà nel browser. Tieni insieme i file di `dist` quando sposti il gioco.

Il doppio clic su **index.html** e il server statico qui sotto permettono di usare le pedine, i pulsanti e la narrazione. Per i comandi vocali in questa versione serve un browser con il modello italiano già disponibile sul dispositivo. Per avere Vosk, le prove di pronuncia e l’API OpenAI usa **Gioca a voce.command**.

### Avvio con un server statico

Per usare un indirizzo fisso, apri il Terminale nella cartella principale del repository ed esegui questo comando con Python 3:

```sh
python3 -m http.server 8766 --bind 127.0.0.1 --directory pimpa/dist
```

Apri [il gioco su questo computer](http://127.0.0.1:8766/). Il server accetta connessioni solo dal tuo Mac. Tieni aperto il Terminale mentre giocate e premi **Ctrl+C** per spegnere il server. Per giocare un altro giorno, rilancia lo stesso comando.

La partita si salva nel browser. Per riprenderla, usa lo stesso browser e lo stesso metodo di avvio. Il file aperto dal Finder, la porta 8766 e la porta 8776 hanno salvataggi separati.

### Come si gioca

1. Premi **Modifica** per scegliere le pedine e i nomi dei giocatori. Se scrivi **Vittorio**, la narratrice lo chiama per nome al suo turno. Per gli altri giocatori usa il nome della pedina.
2. Quando tocca a te, di’ «dado» oppure premi **Lancia il dado** o il dado rosso.
3. Di’ «vai» oppure premi **Muovi** o tocca la pedina. Conta i passi con la narratrice. Segui le frecce da un numero al successivo. La fascia bianca separa i giri della spirale. Alla fine dei passi si apre la casella. Con **Pausa** puoi fermare la scena e con **Rivedi** puoi guardarla di nuovo.
4. Segui quello che fa il tuo personaggio. Sulla 29 la strega gli porge una caramella, poi la pedina vola fino alla 5. Il gioco prosegue da solo. Puoi anche premere **Vola al 5** per partire subito. Vince chi raggiunge la maga.
5. **Trova pedina** avvicina la visuale a chi è di turno. In **Esplora le caselle** puoi sfogliare il percorso e premere **Guarda sul tavolo** per ritrovare una casella sulla plancia. Il pulsante **Ripristina la prospettiva** torna alla vista d’insieme.

### Comandi vocali

Seleziona **Gioca a voce** mentre scegli i giocatori, oppure attivalo dal pannello del turno. Al primo utilizzo concedi al browser il permesso di usare il microfono. Basta attivarlo una volta per tutta la partita, anche quando cambia il giocatore.

| Per | Di’ |
| --- | --- |
| Lanciare il dado | «Dado», «tira», «lancia il dado» |
| Muovere la pedina dopo il lancio | «Vai», «vai vai», «muovi», «avanza», «vai avanti» |
| Proseguire subito da una scena di arrivo | «Ancora», «continua», «avanti» |
| Riascoltare l’indicazione del turno o la scena in corso | «Aiuto», «ripeti» |
| Spegnere il microfono | «Basta», «stop» |

Con il modello sul Mac o l’API, dopo 12 secondi di attesa in silenzio la narratrice suggerisce una volta cosa dire. Dopo 30 secondi senza un comando di gioco chiede «Vuoi continuare a giocare?». Rispondi «sì» entro dieci secondi dalla fine della domanda per proseguire. Con «no» o senza risposta, il gioco chiude il microfono e la partita resta al suo posto.

**Spegni microfono** interrompe l’ascolto anche durante una scena. Puoi riattivare **Gioca a voce** in qualsiasi turno. L’altoparlante accende o spegne voce e suoni, indipendentemente dal microfono. A volume spento le indicazioni restano visibili. L’anteprima, le prove di pronuncia e **Gioca a voce** riattivano l’audio.

### Se una parola è difficile

Apri **Prova voce** e scegli **Dado**, **Vai** o **Ancora**. Premi **Prova microfono**, aspetta «Ti ascolto» e fai una prova senza muovere le pedine. Se «vai» è troppo breve, provate «vai vai» oppure «muovi».

Per adattare il gioco a una pronuncia, seleziona la parola e premi **Impara la voce**. Falla ripetere due volte dalla stessa persona, aspettando che la narratrice abbia finito di parlare fra una volta e l’altra. Un segno di spunta identifica le parole imparate. Puoi insegnare tutte e tre le parole e provare di nuovo prima di premere **Attiva e gioca**. Il gioco confronta i suoni sul dispositivo. Conserva solo le caratteristiche acustiche in memoria, cancellabili con **Cancella esempi** o ricaricando la pagina.

Se la barra non si muove, verifica il microfono selezionato in **Impostazioni di Sistema → Suono → Ingresso**, il permesso in **Privacy e sicurezza → Microfono** e il permesso del sito nel browser. Avvicina il microfono e abbassa l’audio del tavolo se la stanza è rumorosa. Il dado e le pedine restano sempre utilizzabili.

### API OpenAI facoltativa

Nel prototipo privato con bambini usa **Sul Mac**. Per le prove online con audio di test autorizzato, in **Prova voce → API OpenAI** un adulto può inserire una chiave API, confermare che il progetto abbia **Zero Data Retention** attivo e premere **Attiva API**. La conferma non modifica le impostazioni del progetto OpenAI. Vedi le [indicazioni di OpenAI per i minori](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance) e i [confini del prototipo](docs/CONTENT-SAFETY.md#confini-del-prototipo).

La modalità API invia brevi segmenti audio a [GPT Transcribe](https://developers.openai.com/api/docs/guides/speech-to-text) e comporta costi API. Non serve un abbonamento ChatGPT. Se la richiesta fallisce, il gioco riprova sul Mac quando Vosk è pronto. Puoi tornare a **Sul Mac** in qualsiasi momento. La scelta API vale solo per la pagina aperta.

Il server tiene la chiave inserita in memoria fino a **Rimuovi chiave** o allo spegnimento. Può anche leggere `OPENAI_API_KEY` dall’ambiente all’avvio. Non inserire chiavi nel codice o nei file del progetto. Anche con una chiave disponibile, ogni nuova pagina parte in locale.

[Guarda il percorso dall’alto](pimpa/dist/assets/illustrazioni-tabellone.webp)

![Il percorso a spirale di Pimpa con le pedine e il dado sul tavolo 3D](pimpa/anteprima.jpg)

## Sviluppo

- [Stato e prossima azione](PROGRESS.md) e [obiettivi di prodotto](docs/PRODUCT.md).
- [Roadmap per Harness Builder](docs/ROADMAP.md) e [tracce per le schede di ogni milestone](docs/MILESTONES.md).
- [Architettura della piattaforma](docs/ARCHITECTURE.md), [decisioni e proposte](DECISIONS.md), [World Pack v1](docs/WORLD-PACK.md) e [sicurezza per età](docs/CONTENT-SAFETY.md).

### Setup e verifiche locali

Per i test con Node.js 22 o successivo, dalla radice esegui `node --test pimpa/tests/*.test.cjs`. Consulta [setup e verifiche](docs/BOOTSTRAP.md) e [convenzioni del progetto](docs/STYLE.md).

### Documentazione del gioco attuale

- [Piano Parla](docs/plans/PARLA.md) con obiettivi, criteri di accettazione e risultati delle verifiche.
- [Architettura](ARCHITECTURE.MD) con il funzionamento del gioco e l’integrazione dei comandi vocali.
- [Decisioni di progetto](DECISION.MD) con le motivazioni delle scelte su avvio, regole e riconoscimento vocale.
- [Guida ai test](docs/TESTING.md) con i comandi da eseguire e le verifiche da fare sul Mac.
