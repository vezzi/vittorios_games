# Decisioni di progetto

## Il gioco si apre come sito statico

**In uso.** La cartella `pimpa/dist` è la copia giocabile. I file del gioco, le immagini, la voce italiana, i caratteri e Three.js vengono distribuiti insieme. L’apertura dal Finder e l’avvio su indirizzo locale consentono di giocare anche offline. Le texture locali e la vista compatibile coprono l’apertura da file e i browser senza WebGL.

## Ogni modalità di input usa le stesse azioni di turno

**In uso.** `game.js` definisce le regole. `app.js` coordina salvataggi, animazioni e scene tramite `command(action)`. Il pulsante del turno, la plancia e Parla usano questo percorso, così la partita applica i controlli di fase e di concorrenza sempre nello stesso punto.

## Parla usa il riconoscimento del browser per una frase

**In uso.** Il giocatore attiva **Parla** nel pannello del turno. Il primo risultato finale chiude la sessione, con una scadenza di quattro secondi dall’attivazione. Il gioco esegue solo «lancia il dado» o «muovi», nella fase corrispondente. I pulsanti esistenti restano disponibili per giocare in qualsiasi browser supportato dal gioco.

Il riconoscimento italiano sul dispositivo ha la precedenza quando il browser lo dichiara disponibile. Altrimenti si usa il riconoscimento integrato del browser, che può elaborare l’audio online. Il gioco comunica questa possibilità e usa il normale permesso del browser. La funzione opera senza OpenAI, chiavi API o servizi aggiuntivi gestiti dal progetto. [Web Speech API](https://webaudio.github.io/web-speech-api/)

I casi di errore, i tempi esatti e le prove sul Mac sono nel [piano Parla](docs/plans/PARLA.md).

## La narrazione usa registrazioni pronte da riprodurre

**In uso.** Le scene riproducono i 31 MP3 inclusi in [`assets/voce`](pimpa/dist/assets/voce), anche offline. Ogni traccia contiene la battuta e l’indicazione di gioco di `PimpaStories.storyFor()`.

La narratrice è la voce B, «Fiaba giocosa». La traccia della strega è il riferimento, ricreato in locale con Qwen3-TTS VoiceDesign e seed `309`. Le altre tracce sono state generate con Qwen3-TTS Base a partire dallo stesso riferimento. Il volume è normalizzato a −19 LUFS. [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)
