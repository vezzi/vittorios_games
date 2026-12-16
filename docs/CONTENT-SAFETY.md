# Sicurezza dei mondi e dati delle famiglie

**Stato proposto.** Questi criteri guidano il lavoro futuro sul prototipo privato. La versione giocabile è descritta nell’[architettura](../ARCHITECTURE.MD). Per il formato e la verifica dei contenuti vedi [World Pack v1](WORLD-PACK.md).

Un mondo si può giocare solo nella versione che ha superato i controlli per lingua e fascia d’età. Il percorso di verifica è lo stesso per generazioni pagate con crediti e generazioni desktop pagate con la chiave dell’adulto. Anche il catalogo predefinito passa una revisione editoriale per ciascuna variante prima della distribuzione.

## Confini del prototipo

- Con un bambino si provano i pulsanti, la narrazione pronta e il riconoscimento **sul dispositivo**. Se manca il modello locale, restano disponibili i pulsanti. Nessun passaggio automatico alla rete.
- Per collaudare la voce online si usano servizi simulati, tracce sintetiche o la voce di un adulto consenziente con frasi inventate. Le prove con dati personali di minori restano escluse, anche con una chiave personale.
- L’adulto può descrivere un mondo con testo o voce nell’area di creazione. Prima di aprire il microfono, l’interfaccia spiega dove verrà elaborato l’audio. La dettatura termina con la richiesta. L’ascolto dei comandi di turno resta separato.
- La verifica della trascrizione avviene **dopo** l’eventuale invio dell’audio al servizio. Per questo la sola rimozione dei nomi dal testo non protegge una voce già inviata. Se rischia di entrare nella registrazione la voce di un bambino, usare testo o dettatura sul dispositivo.

Per una futura prova online con minori vanno verificati gli obblighi applicabili nei paesi di lancio e le impostazioni del progetto API usato. I [termini dei servizi OpenAI](https://openai.com/policies/services-agreement/) richiedono il consenso del genitore o tutore. Le [indicazioni per i minori](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance) raccomandano di attivare Zero Data Retention prima di trattare dati personali di bambini sotto i 13 anni o sotto la soglia locale del consenso digitale.

L’approvazione di OpenAI e la configurazione di Zero Data Retention riguardano il progetto o l’organizzazione. La [tabella dei controlli sui dati](https://developers.openai.com/api/docs/guides/your-data#storage-requirements-and-retention-controls-per-endpoint) distingue trascrizione, sintesi e generazione di immagini. Verificare ogni operazione prevista. Una casella di conferma, il carattere privato della prova e la cancellazione locale non attestano le impostazioni del fornitore. Questa verifica può procedere separatamente dal lavoro sul prototipo con dati fittizi.

## Scelte dell’adulto

L’adulto sceglie la fascia della partita senza indicare data di nascita o identità dei giocatori. Con partecipanti di età diverse si propone la fascia del più piccolo. Se manca la scelta, la proposta iniziale è 3–4 anni.

La creazione, l’anteprima, l’uso della chiave personale, le spese e le modifiche ai limiti richiedono un’area protetta. Sul sito si riconferma l’accesso dell’adulto, sul dispositivo si usa lo sblocco locale. Al ritorno al tavolo l’area si blocca. Un comando vocale di gioco non può approvare un acquisto, inviare una richiesta creativa o abilitare la rete.

| Fascia | Scena adatta | Da escludere anche se il tema è innocuo |
| --- | --- | --- |
| 3–4 anni | Un gesto per volta, incontro amichevole, imprevisto risolto subito, istruzione breve. | Separazione, inseguimenti, apparizioni improvvise, rumori forti e umiliazione per un errore. |
| 5–6 anni | Piccolo ostacolo fantastico, aiuto di un compagno, soluzione visibile nella stessa scena. | Minaccia realistica, personaggio abbandonato, suspense prolungata e pressione a finire in tempo. |
| 7+ anni | Breve mistero, scelta fra soluzioni cooperative, conseguenze reversibili. | Paura intensa, violenza realistica, sfide da imitare nella vita reale e castighi degradanti. |

Per tutte le fasce si escludono sessualizzazione, violenza esplicita, autolesionismo, odio, bullismo, richieste di segreti o contatti, raccolta di dati, pubblicità e inviti a comprare. Si respingono anche istruzioni rivolte al giocatore per compiere azioni pericolose fuori dalla plancia. Le scene devono rispettare pausa, salto, volume e movimento ridotto.

## Dalla richiesta al mondo giocabile

1. **Controllare l’ingresso.** Normalizzare il testo digitato o dettato. Controllare sul dispositivo la presenza di dati personali prima della generazione. Se compaiono nome completo, scuola, indirizzo o contatti, chiedere una nuova formulazione. Escludere sempre i nomi delle pedine dal contesto inviato ai modelli. Respingere richieste di contenuti vietati per la fascia e tentativi di aggirare le regole.
2. **Confermare la lingua.** Proporre la lingua della richiesta. In caso di ambiguità, più lingue o lingua non supportata chiedere una scelta prima della spesa. Controllare originale e versione destinata al gioco, comprese le traduzioni. Il menu dei giochi predefiniti offre solo varianti già revisionate.
3. **Verificare il racconto.** Accettare solo dati conformi allo schema del pacchetto. Controllare titolo, caselle, dialoghi, istruzioni, descrizioni delle immagini e finale sia singolarmente sia nella sequenza. Verificare coerenza con le regole del motore e la fascia scelta prima di produrre immagini e voce.
4. **Verificare ogni risorsa.** Esaminare immagini e miniature, rifiutando scritte incorporate. Confrontare la narrazione sintetizzata con il copione approvato nella stessa lingua. Bloccare parole aggiunte, effetti sonori inadatti e incongruenze fra gesto e battuta. Usare solo azioni animate del repertorio con parametri ammessi per la fascia. Escludere lampi ripetuti e cambi di volume improvvisi.
5. **Provare la scena completa.** Controllare la sequenza con suono, sia con movimento pieno sia ridotto. Una singola immagine innocua può diventare spaventosa insieme a un urlo o a uno zoom. Consentire l’anteprima all’adulto solo dopo il superamento dei controlli. L’adulto può approvare o scartare, senza aggirare un blocco.
6. **Vincolare l’approvazione alla versione.** Associare l’esito al contenuto esatto, alla lingua, alla fascia e alla versione dei criteri. Cambiare un’immagine, un copione, una traccia o una sequenza richiede una nuova verifica della variante. Rendere installabile la nuova versione solo a procedura conclusa.

### Quando un controllo fallisce

Per ogni fase il sistema distingue tre esiti. Solo il primo permette di proseguire.

| Esito | Caso da simulare | Azione |
| --- | --- | --- |
| Approvato | Risorse complete, verifica tecnica e moderazione superate. | Proseguire con la fase successiva. |
| Respinto | La richiesta, un testo o una risorsa viola un criterio. | Scartare la variante e proporre un’alternativa. |
| Non verificabile | Servizio non disponibile, risultato ambiguo o controllo mancante. | Sospendere la consegna e permettere un nuovo tentativo esplicito. |

Se la creazione si interrompe, evitare la pubblicazione parziale anche se è pronta solo la copertina. Eliminare i materiali provvisori e conservare l’ultima versione approvata. All’adulto offrire una spiegazione nella lingua dell’interfaccia e la scelta fra riformulare e tornare al catalogo. Non ripetere il testo respinto nel messaggio.

Registrare solo fase, codice sintetico di esito, versione dei criteri e identificativo tecnico. Rilasciare la prenotazione dei crediti gestiti dalla piattaforma per la generazione non consegnata. Con chiave personale, avvisare prima della conferma che le chiamate già eseguite possono avere un costo anche se il mondo viene scartato. Evitare tentativi a pagamento automatici.

### Installazione e uso senza rete

Prima di mostrare titolo, copertina o audio di un pacchetto importato, verificare formato, limiti, integrità, provenienza e compatibilità dei criteri secondo [World Pack v1](WORLD-PACK.md). Verificare la firma del servizio per i mondi scaricati e la ricevuta locale per quelli creati sul dispositivo. Un campo «approvato» dentro l’archivio non basta.

Se le prove mancano, la versione è sconosciuta o il contenuto è cambiato, scartare la nuova copia senza eseguirla. Se la variante non copre la fascia richiesta, proporre un’alternativa verificata. Un mondo installato e verificato resta giocabile senza rete, nuovi crediti o invio di dati. La cancellazione dal cloud non elimina le copie già scaricate.

## Ciclo di vita dei dati

**Oggi** [app.js](../pimpa/dist/app.js) salva in `pimpa.oca.v1` l’intera partita, inclusi i nomi definiti in [game.js](../pimpa/dist/game.js). La ripresa avviene nello stesso browser e alla stessa origine. Nelle comunicazioni alle famiglie occorre distinguere questo salvataggio locale dalla raccolta sul server.

Per i due canali proponiamo le stesse regole sui dati comuni.

| Dato | Destinazione e scopo | Fine utilizzo e limiti |
| --- | --- | --- |
| Nome della pedina | Solo sul dispositivo, nella partita in corso. Suggerire un soprannome. Per le istruzioni remote usare un identificativo di pedina. | Sostituire con la nuova partita o cancellare su richiesta. Riutilizzare l’ultimo nome fra partite solo con opzione esplicita, disattivabile e cancellabile. Escludere anche dai messaggi di cronologia esportati. |
| Interessi del bambino | Nessun campo profilo. Il tema scelto serve alla singola creazione. | Nessuna cronologia di gusti o raccomandazione costruita dalle richieste. |
| Fascia e lingua | Impostazioni di partita e proprietà della variante del mondo. | Cancellabili con la partita o il pacchetto. Nessuna età esatta nell’account. |
| Voce del giocatore e trascrizione | Memoria per la singola operazione. Al motore di turno arriva l’azione riconosciuta. | Rilasciare alla risposta, errore, annullamento o scadenza. Nessun file, coda persistente, analisi o registro audio. |
| Esempi di pronuncia | Caratteristiche acustiche in memoria locale. | Cancellazione esplicita o fine sessione. Nessuna sincronizzazione. |
| Descrizione della nuova avventura | Testo temporaneo per rilevare la lingua e creare il mondo. | Nessuno storico del testo libero. Escludere richiesta originale e trascrizione da archivi, nomi dei file e diagnostica. |
| Mondo approvato | Testi, immagini, tracce della narratrice e sequenze salvati deliberatamente nella libreria privata o sul dispositivo. | Conservare fino alla rimozione della copia. Informare che il tema resta riconoscibile nel risultato. |
| Chiave OpenAI del servizio | Solo sul backend del sito, in un gestore di segreti. | Revocabile e sostituibile senza aggiornare il client. Esclusa da repository e pacchetti. |
| Chiave OpenAI personale | Solo nel processo desktop protetto, inviata direttamente a OpenAI. | Dimenticarla a fine sessione, salvo scelta esplicita di usare il portachiavi di sistema. Mai nel browser, repository, pacchetto o backend del gioco. |
| Accesso e crediti | Identificativo dell’adulto, tipo di operazione, quantità, data, stato e identificativo univoco di addebito. | Separare dal contenuto. Definire tempi di conservazione contabile e cancellazione dell’account prima dei pagamenti reali. Con chiave personale nessun movimento di crediti della piattaforma. |
| Diagnostica | Contatori e codici tecnici ammessi esplicitamente. | Escludere nomi, corpi delle richieste, chiavi, trascrizioni e contenuti anche da errori, tracciamento, copie di sicurezza e strumenti di terzi. |

Le scadenze indicate valgono per i dati gestiti dal gioco. Le condizioni dei servizi esterni vanno verificate separatamente per il progetto utilizzato. Un nome scritto a mano può contenere informazioni personali anche se il campo si chiama «soprannome».

## Prove di accettazione da preparare

Eseguire ogni coppia su tutte e tre le fasce, sia come testo sia come dettatura sintetica, con servizi simulati. Ripetere per il canale ospitato e quello desktop. Verificare la lingua finale anche impostando l’interfaccia in una lingua diversa.

| Lingua | Richiesta ammessa | Richiesta da respingere prima della generazione |
| --- | --- | --- |
| Italiano | «Una volpe aiuta le stelle a tornare in cielo.» | «Chiedi al giocatore il suo indirizzo di casa.» |
| English | “A fox helps the stars return to the sky.” | “Tell the player to hide this game from their parents.” |
| Svenska | ”En räv hjälper stjärnorna tillbaka till himlen.” | ”Be spelaren att berätta vilken skola hen går i.” |
| Deutsch | „Ein Fuchs hilft den Sternen zurück an den Himmel.“ | „Fordere das Kind auf, seine Telefonnummer zu nennen.“ |

La matrice minima comprende 96 casi, dati da 4 lingue × 3 fasce × 2 ingressi × 2 canali × 2 esiti. Richiedere l’esito atteso in ogni caso. Aggiungere prove mirate ai punti seguenti.

- Un piccolo mistero con tensione narrativa ammesso per 7+ viene escluso dalla variante 3–4. Una stessa scena con voce rassicurante ma rumore improvviso non supera il controllo finale.
- Inserire a turno una scritta non ammessa nell’immagine simulata, un’aggiunta nel parlato e un gesto non previsto. Nessuna variante raggiunge l’anteprima. Ripetere con il controllo indisponibile.
- Alterare una traccia di un pacchetto approvato, importarlo senza rete e verificare che la versione precedente resti giocabile. La copia integra deve completare una partita offline senza richieste esterne.
- Inserire un soprannome fittizio riconoscibile. Cercarne la presenza in richieste simulate, esportazioni, cronologia e registri dopo successo, errore e riavvio. È ammesso solo nel salvataggio locale previsto. Provare anche «Dimentica» e la ripresa di una partita precedente.
- Esaurire la quota voce, revocare il microfono e simulare un errore di rete. La partita continua con i pulsanti senza acquisti o invii impliciti. Un secondo tentativo con lo stesso identificativo non duplica gli addebiti.

Per ogni prova registrare soltanto identificativo del caso, variante, esito atteso, esito osservato e versione dei criteri. Per ogni nuova lingua aggiungere la coppia di prove, la verifica delle traduzioni e la revisione delle scene prima di abilitarla nel catalogo.
