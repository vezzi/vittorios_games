# Istruzioni del progetto

## Scope e vincoli

La copia giocabile della famiglia è in `pimpa/dist`. Contiene anche i sorgenti. Non ripulire o rigenerare la cartella come se fosse solo un prodotto di compilazione. La roadmap descrive lavoro futuro. Conserva le modifiche già presenti e limita ogni intervento ai file della scheda in esame.

Chiudi sempre i server locali che avvii per questo progetto appena terminati i test, anche se un test fallisce. Prima di concludere, verifica che il server sia spento.

Tieni chiavi API, token e credenziali fuori dal repository, inclusi gli asset generati. In ogni nuova copia abilita il controllo prima del commit con `git config --local core.hooksPath .githooks`. Se il controllo segnala un file, verifica la corrispondenza senza stampare il valore.

Per le anteprime locali usa il browser integrato di Codex. Per Playwright autonomo usa Chromium Headless Shell della versione corrispondente. Se manca, esegui le prove possibili nel browser integrato e indica le restanti come non eseguite. Avvia Google Chrome o Chrome for Testing solo su richiesta esplicita, anche senza interfaccia.

## Mappa dei documenti

- Leggi [stato e prossimo passo](PROGRESS.md), [roadmap](docs/ROADMAP.md) e [prodotto](docs/PRODUCT.md). Le decisioni approvate e le proposte sono distinte in [DECISIONS.md](DECISIONS.md).
- Per il gioco attuale consulta [ARCHITECTURE.MD](ARCHITECTURE.MD), [DECISION.MD](DECISION.MD) e il [README](README.md#sviluppo). Per il progetto futuro usa [architettura della piattaforma](docs/ARCHITECTURE.md), [formato dei mondi](docs/WORLD-PACK.md) e [sicurezza dei contenuti](docs/CONTENT-SAFETY.md).
- Per una scheda usa [scomposizione delle milestone](docs/MILESTONES.md), [avvio e verifiche](docs/BOOTSTRAP.md), [stile](docs/STYLE.md) e [guida ai test](docs/TESTING.md).

## Flusso di sessione

1. Controlla `git status --short`, la milestone corrente e le dipendenze. Harness Builder può omettere `dist` dalla scansione. Controlla direttamente i file interessati.
2. Usa esempi sintetici, fornitori simulati e salvataggi di prova isolati. Evita durante le verifiche acquisti, credenziali reali, invio di voce infantile e sovrascrittura delle partite di famiglia.
3. Esegui i controlli pertinenti dalla radice. La regressione locale è `node --test pimpa/tests/*.test.cjs`. Nel lavoro manuale registra in [PROGRESS.md](PROGRESS.md) risultati osservati, prove mancanti e prossima azione. Aggiorna la roadmap al completamento verificato della milestone. Per le schede gestite dal runner segui i limiti dei percorsi e lascia al runner gli aggiornamenti di sua competenza.
