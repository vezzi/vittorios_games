# Registro di lavoro

## Current state · 16 dicembre 2026

Il gioco italiano della famiglia rimane il riferimento giocabile. La prima prova con Vittorio ha dato un riscontro positivo sul gioco e sul riconoscimento locale. Animazioni e naturalezza della narratrice sono i primi aspetti qualitativi da approfondire. [Piano Parla](docs/plans/PARLA.md) conserva i risultati tecnici precedenti.

Preparato il materiale Markdown per Harness Builder. [M01](docs/MILESTONES.md#m01) è la prima milestone proposta. Nessuna delle milestone della piattaforma è dichiarata completata. Nessuna scheda è stata pubblicata, nessun servizio è stato distribuito e nessun dato di progetto di Harness Builder è stato creato durante la pianificazione.

La copia di lavoro conteneva già modifiche alla voce e alla documentazione, inclusi file non tracciati. Preservare questi file nella prossima sessione e distinguere i cambiamenti per scheda prima di ogni eventuale commit.

## Verifiche del 16 dicembre 2026

- `node --check pimpa/dist/app.js` e `node --check pimpa/server.mjs` completati con esito positivo con Node.js 24.14.0.
- [Comando esplicito delle quattro suite](docs/BOOTSTRAP.md#livelli-di-verifica) completato con 27 prove superate, zero errori e zero prove saltate. Copre regressioni del gioco attuale e servizi simulati.
- Riscontro per M03. La traccia 29 misura 8,856 s con ffprobe. Il movimento principale è programmato per 1.900 ms dopo 220 ms di attesa. La valutazione della qualità del parlato resta una prova di ascolto.
- Verifica in sola lettura con i moduli della copia locale di Harness Builder. L’inventario ha trovato otto file obbligatori e la directory `docs`, tutti ai percorsi attesi. La registrazione simulata in memoria ha riconosciuto i documenti e il comando Node. Il pianificatore ha accettato M01 come bozza in memoria. Il passaggio simulato attraverso le 13 milestone ha estratto 41 punti di verifica. Le 51 tracce di scheda in `docs/MILESTONES.md` restano proposte.
- Controllati i collegamenti interni e gli esempi JSON. Esclusi i Markdown e la directory `.git`, il confronto delle impronte dei 148 file conferma che nomi, permessi e contenuti sono rimasti invariati. Nessun aggiornamento dello spazio di lavoro di Harness Builder.
- Nessun avvio di server, microfono, browser, servizi OpenAI o pagamento per questa preparazione. Nessuna prova del nuovo prodotto, di installazione desktop o su tablet.

## Next action · Pianificare M01

Aprire la radice con Harness Builder, seguire [la registrazione](docs/BOOTSTRAP.md#registrare-il-progetto-esistente) e usare **Roadmap → Plan Epic**. Rivedere M01-A fino a M01-D e la verifica indipendente dei cinque punti. Nessuna modifica al gioco nella prima milestone.

L’hook obbligatorio per le credenziali è configurato in `.githooks`. La versione locale esaminata di Harness Builder blocca i propri commit automatici in presenza dell’hook. Mantenere l’hook attivo, usare la pianificazione e la verifica manuale descritta in [BOOTSTRAP.md](docs/BOOTSTRAP.md). Il limite riguarda l’esecuzione automatica, non la preparazione degli Epic.
