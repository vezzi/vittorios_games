# Preparazione e uso con Harness Builder

La radice è la cartella Git `vittorios_games` che contiene `AGENTS.md`, `docs` e `pimpa`. Le istruzioni si riferiscono alla copia giocabile e ai documenti presenti. Leggere [PROGRESS.md](../PROGRESS.md) per distinguere i controlli eseguiti da quelli disponibili.

## Prerequisiti e setup

- Per leggere e pianificare bastano la cartella del progetto e Harness Builder configurato separatamente. La connessione dell’assistente per pianificare un Epic è indipendente dai servizi del gioco.
- Per la partita statica aprire [index.html](../pimpa/dist/index.html) con le sue risorse accanto. I file sono già pronti. Non c’è un progetto npm da installare nella radice.
- Per le suite usare Node.js 22 o successivo. Per Vosk reale servono anche macOS e Python 3. La prima preparazione scarica circa 56 MB fra libreria e modello. Le prove sintetiche con il modello reale richiedono anche `say`, voce Alice e FFmpeg. Sono separate dalle suite di base.
- In una nuova copia eseguire `git config --local core.hooksPath .githooks`. Nella copia esistente controllare che il valore sia `.githooks` e il controllo pre-commit eseguibile. Non stampare eventuali segreti segnalati.

Dalla radice verificare l’ambiente prima di intervenire.

```sh
git status --short --branch
git config --local --get core.hooksPath
node --version
```

## Registrare il progetto esistente

1. **Open a project** sulla radice. Usare il codice esistente come punto di partenza. Il [README](../README.md) descrive come si gioca oggi. [PRODUCT.md](PRODUCT.md) è il riferimento per gli obiettivi futuri. L’apertura può creare lo spazio di lavoro di Harness Builder. Non preparare a mano il suo JSON.
2. **Documents → Review resource setup**. Registrare i percorsi esatti già presenti. L’inventario atteso è di otto documenti e una directory. Se l’app propone di creare file vuoti, verificare di aver scelto la radice giusta prima di continuare.
3. Controllare i quattro documenti di radice `AGENTS.md`, `README.md`, `DECISIONS.md`, `PROGRESS.md` e i quattro in `docs/` denominati `PRODUCT.md`, `ARCHITECTURE.md`, `BOOTSTRAP.md`, `STYLE.md`. Conservare i distinti `ARCHITECTURE.MD` e `DECISION.MD` di radice come riferimento italiano del gioco in uso.
4. **Roadmap** legge [docs/ROADMAP.md](ROADMAP.md). Si possono registrare come guide aggiuntive [MILESTONES.md](MILESTONES.md), [WORLD-PACK.md](WORLD-PACK.md), [CONTENT-SAFETY.md](CONTENT-SAFETY.md) e [TESTING.md](TESTING.md). Il piano vocale storico rimane in [plans/PARLA.md](plans/PARLA.md).
5. **Roadmap → Plan Epic** sulla sola milestone corrente. Verificare che il primo Epic sia M01, con cinque punti. Portare nel contesto della pianificazione il relativo blocco di [MILESTONES.md](MILESTONES.md#m01). L’assistente può vedere estratti e non seguire i link. Confrontare le schede proposte con l’elenco, definire percorsi e dipendenze, includere la verifica finale. La pubblicazione delle schede nel Backlog è un’azione distinta.
6. Dopo lavoro e verifiche effettive, **Roadmap → Update roadmap** permette di selezionare la prova dal registro, esaminare l’anteprima e promuovere il successore. Preservare i risultati storici. Non contrassegnare come superati punti privi di evidenza.

### Limiti della versione di Harness Builder esaminata

**Pianificazione disponibile, esecuzione automatica da tenere spenta.** Il controllo Git della versione locale di Harness Builder rifiuta i commit automatici quando trova un hook pre-commit eseguibile. Il progetto usa proprio questo controllo per le credenziali. Lasciarlo attivo. Usare le schede per guidare il lavoro, verificare localmente e usare Git ordinario per eventuali commit autorizzati. Per abilitare l’esecuzione automatica in futuro, verificare il supporto agli hook e la presenza di `PROGRESS.md` tracciato e pulito. Rivedere separatamente i file già modificati prima dell’avvio.

La scansione di Harness Builder esclude di norma `dist`. Qui `pimpa/dist` contiene sorgenti e asset binari. I salvataggi risiedono separatamente nel browser. Controllare manualmente i percorsi nell’[architettura](ARCHITECTURE.md) e specificare i file in ogni scheda. Una scansione vuota non dimostra l’assenza di codice o differenze. Usare dati fittizi anche nelle schede e nelle conversazioni, che possono persistere nello spazio di lavoro.

## Readiness probes

| Capacità | Prova | Risultato da osservare |
| --- | --- | --- |
| Leggere lo stato | Aprire [PROGRESS.md](../PROGRESS.md) e controllare il ramo | Ultima verifica, sue limitazioni e modifiche già presenti riconoscibili |
| Scegliere il lavoro | Leggere [la milestone attiva](ROADMAP.md#current-milestone) e la traccia con lo stesso ID | Un solo obiettivo, prerequisiti e prova di uscita. Nessun avvio automatico |
| Avviare il gioco | Aprire l’ingresso statico nel browser integrato, con dati di prova isolati | Tavolo, dado, movimento e scena disponibili senza provider. Non sovrascrivere una partita reale |
| Eseguire i test | Eseguire il comando Node esplicito qui sotto | Quattro file di test trovati, asserzioni eseguite, nessun servizio esterno o microfono richiesto |

## Livelli di verifica

**1. Sintassi.** Due controlli attuali su file rappresentativi. Nessuna compilazione o verifica dei tipi è configurata per l’intero repository.

```sh
node --check pimpa/dist/app.js
node --check pimpa/server.mjs
```

**2. Unità e integrazione simulata.** Comando esplicito per la rilevazione di Harness Builder, dalla radice. Aggiornare l’elenco quando si aggiungono suite.

```sh
node --test pimpa/tests/journey.test.cjs pimpa/tests/narrator.test.cjs pimpa/tests/recognition.test.cjs pimpa/tests/voice.test.cjs
```

**3. Ingresso reale.** La [guida ai test](TESTING.md) distingue la pagina statica, la prova browser a due giocatori con audio simulato e la voce reale. La pagina di prova è [voice-game.html](../pimpa/tests/voice-game.html). Oggi manca un unico comando automatico dalla radice che copra anche il percorso utente reale e raccolga le osservazioni di M01. Progettarlo in [M01-C e chiusura](MILESTONES.md#m01).

Per controlli visivi usare il browser integrato di Codex. Per Playwright autonomo usare solo Chromium Headless Shell della versione corrispondente. Se assente, eseguire nel browser integrato quanto supportato e registrare il resto come non eseguito. Nessun avvio di Chrome installato o Chrome for Testing senza richiesta esplicita.

### Servizi locali facoltativi

Per la prova simulata controllare prima la porta con `lsof -nP -iTCP:8767 -sTCP:LISTEN`. Se libera, dalla radice eseguire il comando seguente e aprire [la prova locale](http://127.0.0.1:8767/tests/voice-game.html).

```sh
python3 -m http.server 8767 --bind 127.0.0.1 --directory pimpa
```

Per Vosk sul Mac controllare invece la porta 8776 e avviare `node pimpa/server.mjs` senza apertura automatica del browser. Il [README](../README.md) spiega l’avvio per la famiglia. Usare porte libere e profili isolati. Al termine di ogni prova, anche in caso di errore, interrompere con Ctrl+C il solo processo avviato per la prova e ripetere il controllo sulla porta scelta. Verificare che il processo della prova abbia liberato la porta.

## Evidenza di chiusura

Con lavoro manuale registrare in [PROGRESS.md](../PROGRESS.md) data, ID, comandi effettivi, risultati per punto, limiti, eventuale pulizia e prossimo passo. Se in futuro si abiliterà il flusso automatico, il runner gestirà il passaggio di consegne e la chiusura della roadmap. Non includere la roadmap fra i normali file da modificare della scheda gestita.

Il verificatore conclusivo previsto da Harness Builder deve emettere una sola riga `MILESTONE N PASS osservazione` per punto effettivamente verificato. N è l’ordine nella milestone corrente, da 1. Per le successive inserire dopo PASS l’identificativo fornito da Harness Builder. Un output precompilato, un test saltato o il solo esito delle suite storiche non costituiscono prova di completamento.
