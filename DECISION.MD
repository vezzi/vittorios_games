# Decisioni di progetto

## Il gioco rimane disponibile anche come sito statico

**In uso.** La cartella `pimpa/dist` è la copia giocabile. I file del gioco, le immagini, la voce italiana, i caratteri e Three.js vengono distribuiti insieme. L’apertura dal Finder e l’avvio su indirizzo locale consentono di giocare anche offline. Le texture locali e la vista compatibile coprono l’apertura da file e i browser senza WebGL.

## Ogni modalità di input usa le stesse azioni di turno

**In uso.** `game.js` definisce le regole. `app.js` coordina salvataggi, animazioni e scene tramite `command(action)`. Il pulsante del turno, la plancia e i comandi vocali usano questo percorso, così la partita applica i controlli di fase e di concorrenza sempre nello stesso punto.

## Gioca a voce resta attivo per tutta la partita

**In uso.** Una sola attivazione permette di lanciare, muovere e chiudere le scene anche nei turni dei giocatori successivi. La selezione dei partecipanti offre la stessa opzione del pannello di gioco. La modalità vocale si spegne quando la scheda passa in secondo piano e alla fine della partita.

Il gioco chiede conferma dopo 30 secondi senza una frase di gioco. La domanda e l’annuncio di chiusura usano la stessa narratrice delle scene. L’ascolto della risposta inizia dopo la domanda e dura dieci secondi. Il comando dell’altoparlante silenzia anche queste battute. Il pulsante **Spegni microfono** ferma l’acquisizione e lascia attiva la narrazione.

## Riconoscimento in italiano sul Mac e API facoltativa

**In uso.** Il riconoscimento del browser non aveva restituito trascrizioni affidabili. Il percorso consigliato usa [Vosk small italiano 0.22](https://alphacephei.com/vosk/models) sul Mac. Scarichiamo libreria e modello con verifica SHA-256, fuori dal repository. La pagina statica può usare esclusivamente il riconoscimento locale del browser. Nessun passaggio automatico dal Mac alla rete.

Le parole brevi e le ripetizioni riducono la difficoltà per chi sta imparando a parlare. Due esempi facoltativi per parola aiutano a riconoscere una pronuncia personale. La pagina conserva solo i dati spettrali nella propria memoria. La scelta privilegia la riservatezza rispetto al riutilizzo degli esempi dopo una ricarica.

L’alternativa esplicita usa [l’API di trascrizione OpenAI](https://developers.openai.com/api/docs/guides/speech-to-text). Per questo gioco destinato a un bambino di tre anni l’adulto deve confermare che Zero Data Retention sia già attivo nel progetto API. Il gioco non verifica questa impostazione sul conto. Vedi le [indicazioni di OpenAI per i minori](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance). Chiave, audio e trascrizioni non entrano nei salvataggi.

La [guida ai test](docs/TESTING.md) descrive i casi di errore, i tempi di attesa e le prove sul Mac.

## La narrazione usa registrazioni pronte da riprodurre

**In uso.** Le scene riproducono i 31 MP3 inclusi in [`assets/voce`](pimpa/dist/assets/voce), anche offline. Ogni traccia contiene la battuta e l’indicazione di gioco di `PimpaStories.storyFor()`.

La narratrice è la voce B, «Fiaba giocosa». La prima registrazione della strega, creata in locale con Qwen3-TTS VoiceDesign e seed `309`, ha dato voce alle altre tracce tramite Qwen3-TTS Base. Le nuove scene di ritorno usano come riferimenti quella registrazione o la sosta della zucca sulla 9. Il volume è normalizzato a −19 LUFS. [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)

Le caselle 16, 20 e 29 danno un piccolo segnale di dispiacere e chiudono con «Coraggio!». La freccia e il numero restano leggibili anche a volume spento e con movimento ridotto. La destinazione conserva il proprio effetto, compreso il turno di riposo all’11.

Le battute della [guida](pimpa/dist/assets/voce/guida) e le 14 soste prima identiche sono state sintetizzate sul Mac con Qwen3-TTS Base 1.7B a 4 bit, usando come riferimento la traccia sintetica originale della casella 29. I file sono MP3 mono a 24 kHz.

Il nome scelto per la partita determina l’annuncio del turno. Per i nomi delle pedine, Vittorio, Papà e Mamma ci sono registrazioni incluse. Per gli altri nomi la guida usa esclusivamente una voce italiana che il browser identifica come locale. Se manca o non risponde, la registrazione «Tocca a te!» accompagna il nome sullo schermo. Il nome libero non entra in un URL o nella richiesta di riconoscimento vocale.
