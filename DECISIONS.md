# Decisioni sulla piattaforma

Data della pianificazione iniziale 16 dicembre 2026. Le scelte già implementate sul Mac restano in [DECISION.MD](DECISION.MD). Qui si registra il prodotto concordato e si evidenziano le scelte tecniche ancora da verificare. Una voce accettata non significa che la funzione sia disponibile.

## Decisioni accettate

| ID | Scelta e motivo | Conseguenza per le schede |
| --- | --- | --- |
| D01 | Il prototipo privato continua a essere utilizzato in famiglia. Il riconoscimento attuale ha ricevuto un riscontro positivo. | Conservare avvio, partite e voce esistenti. Fissare prima un confronto riproducibile, poi sperimentare regia e narrazione in un ingresso separato. |
| D02 | Fasce 3–4, 5–6, 7+ con durata, difficoltà e animazioni diverse. Ogni mondo deve essere adatto ai partecipanti. | Scegliere una fascia per il tavolo. Controllare richiesta, risorse prodotte e scena completa prima di mostrarle. Niente profilazione per interessi. |
| D03 | Italiano, inglese, svedese e tedesco al lancio. La lingua fa parte dell’esperienza. | Menu per i giochi pronti. Per un mondo generato seguire la lingua scritta o parlata. Prevedere un registro estendibile e una prova di quinta lingua. |
| D04 | Priorità a Mac e Windows, poi iPad e tablet Android, infine telefoni. | Verifiche per sistema operativo e fattore di forma. Il lavoro su app mobili dedicate è differito. |
| D05 | Desktop gratuito, catalogo incluso limitato, comandi vocali offline scaricabili o OpenAI opzionale. | Nessun account o configurazione da Terminale per il gioco locale di base. Un errore vocale lascia la partita controllabile. |
| D06 | Per creare sul desktop l’adulto paga il fornitore con la propria chiave. Il sito usa la chiave del gestore. | Creazione inizialmente online in entrambe le versioni, a parità di funzioni. Nessuna quota piattaforma per creazioni personali. Nessuna chiave chiesta ai clienti del sito. |
| D07 | Sul sito l’adulto accede al proprio account. La creazione è a pagamento e la voce ha una quota con ricariche. | Separare i due consumi e i controlli dell’adulto. La quota esaurita non impedisce di terminare la partita a pulsanti. Durante il prototipo simulare gli addebiti. |
| D08 | I mondi creati o scaricati devono restare giocabili offline. | Salvare localmente risorse e narrazione. Il replay e il nuovo download di un mondo consegnato non sono nuove generazioni. |
| D09 | I nomi si scelgono per partita e si possono riusare sul dispositivo. Niente archivio degli interessi o registrazioni del parlato. | Distinguere il salvataggio locale dei soprannomi dal trattamento remoto. Non inserire i nomi delle pedine in richieste creative, telemetria o pacchetti. |
| D10 | Google Cloud, obiettivo pilota di circa 20 € al mese prima dell’utilizzo delle API. | Misurare i costi per volume e considerare i modelli di accesso, pagamento e distribuzione dei progetti TiroFori e Brandwhisper. La cifra è un obiettivo di esercizio. |
| D11 | Partite a distanza e generazione con modelli locali sono possibilità future. | Rappresentare eventi indipendenti dalla lingua e mantenere sostituibile il generatore. Rimandare rete multiplayer e generatore offline. |

## Proposte da verificare

| Proposta | Ipotesi di partenza | Quando e come decidere |
| --- | --- | --- |
| P01 | [World Pack v1](docs/WORLD-PACK.md) dichiarativo, revisioni immutabili, firma per download e ricevuta per generazione desktop | M02 e M08. Verificare due mondi per le stesse regole, rifiuto di modifiche e ripresa offline. Un eventuale trasferimento delle creazioni personali fra computer richiede una decisione ulteriore. |
| P02 | Tempi di 5–10, 10–20 e 20–30 minuti. Una voce coerente e revisionata per lingua, animazioni guidate dai gesti del racconto | M03–M05. Confrontare scene e partite complete con ascolto umano e prove sintetiche separate. |
| P03 | Applicazione con finestra desktop e processo nativo per credenziali e modelli. Riusare Vosk dove appropriato. | M06. Confrontare prototipi sui due sistemi, verificare disponibilità e licenza per ogni lingua, compreso lo svedese. |
| P04 | Anche la voce OpenAI desktop usa la chiave personale. Il riuso del soprannome fra partite richiede una scelta locale cancellabile. | Confermare la modalità dei nomi in M04 e il pagante della voce in M08. La chiave personale per generare sul desktop è già concordata. |
| P05 | Un servizio Cloud Run, autenticazione gestita, Firestore, archivi privati, hosting statico e pagamenti Stripe simulati | M09–M10. Confrontare costo e complessità con PostgreSQL gestito. Confermare tecnologie, quote e prezzi dopo misure documentate. |
| P06 | Le prove di rete usano fornitori simulati e contenuti fittizi. La voce infantile resta sul dispositivo. | Permette di procedere con il prototipo senza richiedere ora l’approvazione Zero Data Retention. Prima di trattare dati personali di minori via API verificare i [requisiti per canale e fornitore](docs/CONTENT-SAFETY.md#confini-del-prototipo). |

## Come aggiornare il registro

Mantenere gli ID. Per una decisione nuova indicare data, motivo, conseguenze osservabili, prove e identificativo della scelta eventualmente sostituita. Se una proposta resta incerta, conservarla nella sezione delle proposte con l’esperimento che può risolverla. L’ordine di consegna è definito una sola volta nella [roadmap](docs/ROADMAP.md).
