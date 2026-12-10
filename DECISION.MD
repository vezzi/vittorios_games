# Decisioni di progetto

## Il gioco si apre come sito statico

**In uso.** La cartella `pimpa/dist` è la copia giocabile. I file del gioco, le immagini, la voce italiana, i caratteri e Three.js vengono distribuiti insieme. L’apertura dal Finder e l’avvio su indirizzo locale consentono di giocare anche offline. Le texture locali e la vista compatibile coprono l’apertura da file e i browser senza WebGL.

## Ogni modalità di input usa le stesse azioni di turno

**In uso.** `game.js` definisce le regole. `app.js` coordina salvataggi, animazioni e scene tramite `command(action)`. Il pulsante del turno, la plancia e i comandi vocali usano questo percorso, così la partita applica i controlli di fase e di concorrenza sempre nello stesso punto.

## Gioca a voce resta attivo per tutta la partita

**In uso.** Una sola attivazione permette di lanciare, muovere e chiudere le scene anche nei turni dei giocatori successivi. La selezione dei partecipanti offre la stessa opzione del pannello di gioco. La modalità vocale si spegne quando la scheda passa in secondo piano e alla fine della partita.

Il gioco chiede conferma dopo 30 secondi senza una frase di gioco. La domanda e l’annuncio di chiusura usano la sintesi vocale italiana del browser anche con i suoni di scena disattivati. L’ascolto della risposta inizia dopo la domanda e dura dieci secondi.

Il riconoscimento italiano sul dispositivo ha la precedenza quando il browser lo dichiara disponibile. Altrimenti si usa il riconoscimento integrato del browser, che può elaborare l’audio online. Il gioco comunica questa possibilità e usa il normale permesso del browser. La funzione opera senza OpenAI, chiavi API o servizi aggiuntivi gestiti dal progetto. [Web Speech API](https://webaudio.github.io/web-speech-api/)

I casi di errore, i tempi esatti e le prove sul Mac sono nel [piano Parla](docs/plans/PARLA.md).

## La narrazione usa registrazioni pronte da riprodurre

**In uso.** Le scene riproducono i 31 MP3 inclusi in [`assets/voce`](pimpa/dist/assets/voce), anche offline. Ogni traccia contiene la battuta e l’indicazione di gioco di `PimpaStories.storyFor()`.

La narratrice è la voce B, «Fiaba giocosa». La traccia della strega è il riferimento, ricreato in locale con Qwen3-TTS VoiceDesign e seed `309`. Le altre tracce sono state generate con Qwen3-TTS Base a partire dallo stesso riferimento. Il volume è normalizzato a −19 LUFS. [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)
