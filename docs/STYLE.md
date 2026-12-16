# Stile e convenzioni

## Conventions · Codice in uso

| Dove | Convenzione osservata |
| --- | --- |
| [index.html](../pimpa/dist/index.html), [board.js](../pimpa/dist/board.js) | Script differiti, moduli racchiusi in funzioni, API esplicite su `globalThis`. Il caricamento da file è un percorso reale. |
| [game.js](../pimpa/dist/game.js), [app.js](../pimpa/dist/app.js) | Identificativi in inglese, nomi come `planMove` e `playJourney`, messaggi italiani. Regole separate dall’interazione. |
| [stories.js](../pimpa/dist/stories.js), [narrator.js](../pimpa/dist/narrator.js) | Ogni riproduzione ha una vita limitata. Annullare callback fuori tempo, conservare pausa, replay e movimento ridotto. |
| [server.mjs](../pimpa/server.mjs), [recognition.mjs](../pimpa/voice/recognition.mjs) | Moduli Node ESM, dipendenze iniettabili per le prove, limiti sulle richieste e annullamento esplicito. |
| [Test](../pimpa/tests) | `node:test`, `node:assert/strict`, orologi, microfoni e fornitori sostitutivi. Descrizioni delle prove in italiano. |

Mantenere la formattazione del file toccato. Nei sorgenti JavaScript ricorrono due spazi, doppi apici e punto e virgola. In Python quattro spazi. Evitare riformattazioni di asset, codice di terzi e file estranei all’obiettivo della scheda.

## Convenzioni proposte per il nuovo codice

- Tenere le regole indipendenti da lingua, rendering, storage e connessioni. Ricevere il risultato del dado come parametro. Usare codici stabili per azioni ed effetti.
- Separare richieste di creazione, comandi vocali e narrazione. Non riutilizzare una frase durante un cambio di modalità. Segnalare quale motore è attivo e come tornare ai pulsanti.
- Riunire stringhe, varianti, plurali e audio nei pacchetti linguistici. Usare frasi naturali complete e istruzioni brevi per i piccoli. Evitare testi disegnati nelle immagini o assemblati parola per parola.
- Consentire tastiera, tocco e puntatore. Conservare il focus nei dialoghi, etichette accessibili e alternative visive all’audio. Le azioni della scena non decidono lo stato di gioco.
- Nei test utilizzare identità e fornitori fittizi. Verificare annullamento, errore e ripetizione oltre al caso riuscito. Per ogni bug conservare una prova che ne riproduca il sintomo.
- Usare Markdown semplice con collegamenti relativi e tabelle regolari. Conservare le intestazioni di controllo di [ROADMAP.md](ROADMAP.md) e gli identificativi delle milestone. Tenere distinte regole correnti, decisioni approvate e proposte.

## Strumenti di verifica

La [guida di preparazione](BOOTSTRAP.md) indica i comandi completi. `node --check` controlla la sintassi del file indicato. Le suite Node controllano comportamenti specifici. Non esiste un comando globale di lint, formattazione, build o prova browser. Il controllo Git del progetto esamina il contenuto in preparazione per il commit alla ricerca di alcuni formati di chiave e mostra solo i percorsi. Conservare le credenziali fuori dal repository indipendentemente dal risultato del controllo.

Prima di passare il lavoro a un’altra persona verificare `git diff --check`, esaminare anche i file nuovi e registrare prove mancanti. Una prova simulata non dimostra correttezza percettiva, accento, supporto hardware o costo reale.
