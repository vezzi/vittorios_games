# Dalle milestone alle schede

Questa guida dettaglia i risultati della [roadmap](ROADMAP.md). La roadmap determina ordine e stato. Qui le sigle come M03-B identificano proposte di scheda. I numeri come 3.2 identificano prove di accettazione. Nessuna scheda è stata eseguita.

| Traguardo | Cosa si può mostrare | Milestone |
| --- | --- | --- |
| Riferimento | Risultati riproducibili della partita che funziona oggi | [M01](#m01) |
| Esperienza | Un incontro animato, un catalogo adatto all’età e quattro lingue | [M02](#m02) – [M05](#m05) |
| Desktop | Gioco gratuito autonomo su Mac e Windows, con voce scaricabile | [M06](#m06) |
| Creazione | Stessi controlli sui due canali e spesa personale separata | [M07](#m07) – [M08](#m08) |
| Sito | Accesso adulto, crediti, voce e mondi scaricabili | [M09](#m09) – [M12](#m12) |
| Valutazione | Evidenza su desktop e tablet, rischi residui e costo pilota | [M13](#m13) |

## Come impostare una scheda

Copiare nella pianificazione il blocco della milestone attiva. Ogni riga può diventare una scheda o essere divisa per piattaforma. Prima dell’approvazione indicare i file precisi, le esclusioni, il comando di verifica dalla radice, i prerequisiti e i punti coperti. Le lettere indicano l’ordine suggerito. Condividere solo esempi fittizi, senza contenuti privati. La verifica conclusiva dipende da tutte le schede di consegna.

Per ogni prova registrare precondizione, azione, esito atteso, osservazione, piattaforma, lingua e natura simulata o reale. Riprovare dopo interruzione. Registrare separatamente i giudizi umani. Se un prerequisito manca, indicare il punto ancora aperto. [BOOTSTRAP.md](BOOTSTRAP.md) spiega l’uso in Harness Builder e il limite attuale dei commit automatici.

## M01

**Partita di riferimento.** Solo prove e relativa documentazione. Leggere [game.js](../pimpa/dist/game.js), [app.js](../pimpa/dist/app.js), [stories.js](../pimpa/dist/stories.js), [la prova vocale](../pimpa/tests/voice-game.html) e le quattro suite già presenti. Nuovi percorsi suggeriti in questa tabella. Non usare il profilo del browser della famiglia.

| Scheda | Consegna e dipendenze | Prova da richiedere |
| --- | --- | --- |
| M01-A | In `tests/reference.test.cjs` costruire due posti senza nomi reali, lanci fissati e un archivio effimero. Inventariare le suite attese e misurare i file del gioco prima e dopo. | 1.1. Togliere una suite dall’elenco in una copia di prova deve causare errore. Verificare assenza di scritture sul gioco. |
| M01-B | Dopo A, confrontare con `journey.test.cjs` un lancio da 26 di valore 3, arrivo 29 e destinazione 5. Riprendere separatamente i quattro stati. Aggiungere turno saltato, nuovo tiro e vittoria. | 1.2–1.3. Per ogni turno confrontare pedine, fase, giocatore e salti. Iniettare un secondo risultato dopo la chiusura dell’ascolto. |
| M01-C | Dopo A, in `tests/reference-browser.mjs` proporre una prova dell’ingresso reale, senza modificare la pagina. Preparare lanci deterministici, permesso negato e riconoscitore simulato in contesti distinti. | 1.2 e 1.4. Affiancare il percorso manuale a quello vocale fino alla vittoria. Provare ricarica durante il viaggio. Controllare storage, assenza di rete esterna e pulizia anche su errore. |
| M01-D | Dopo A, misurare il movimento e la traccia 29 con un orologio di prova e i metadati dell’audio locale. Preparare la griglia editoriale per M03. | 1.5. Riportare durate realmente osservate e intervallo senza movimento. Spiegare scostamenti dal riferimento 2,12 s su 8,856 s senza imporre che il difetto persista. |

**Chiusura.** Dopo B, C e D proporre `tests/verify-reference.mjs` come punto indipendente dalla radice. Deve eseguire le verifiche, propagare un errore delle suite o del browser e riportare un’osservazione per punto. Questi percorsi non esistono ancora. Le prove manuali nel browser integrato restano distinguibili dalla verifica automatica.

## M02

**Motore e primo World Pack.** Richiede M01. Usare [il contratto v1](WORLD-PACK.md) in un ingresso separato. Non importare salvataggi reali.

- **M02-A · Stato e regole.** Separare gli identificativi dei personaggi dai nomi e i codici di avviso dal testo. Confrontare con M01 tutti i lanci 1–6 da ogni casella valida. Esplicitare come vengono applicati gli effetti di destinazione.
- **M02-B · Lettore.** Preparare due piccoli mondi originali per le stesse regole. Interpretare solo i tipi ammessi. Rigettare risorse mancanti, impronte errate, riferimenti esterni e comandi non riconosciuti prima di mostrarli.
- **M02-C · Coordinatore.** Collegare A e B alle due viste del tavolo. Registrare la fase prima di ogni animazione. Scartare azioni duplicate o future, riaprire una revisione immutabile e gestire una revisione assente.
- **M02-D · Compatibilità.** Provare una copia sintetica del vecchio formato con e senza viaggio. Eseguire in archivio separato e dimostrare che l’originale è rimasto identico.

**Prova finale 2.1–2.3.** Confrontare la sequenza logica delle due partite dopo ogni azione. Installare una variante errata a partita aperta e proseguire con quella precedente.

## M03

**Scena pilota.** Richiede M02. Si lavora sulla scena sperimentale, mantenendo la 29 storica come confronto.

- **M03-A · Recitazione.** Preparare cinque battute di prova per saluto, dado, conteggio, consegna e vittoria. Mettere a confronto almeno due letture disponibili con stesso testo e volume. Segnalare quale file o voce di riserva viene riprodotta.
- **M03-B · Personaggi.** Preparare pose articolate, direzione dello sguardo, presa della mano e passaggio dell’oggetto. Verificare la geometria all’inizio e alla fine del contatto.
- **M03-C · Sincronizzazione.** Legare i gesti alla traccia con i [tempi di prova](WORLD-PACK.md#esempio-di-regia-per-la-casella-29). Congelare gesto e audio in pausa. Invalidare la riproduzione precedente al replay. A volume spento conservare l’orologio e l’istruzione.
- **M03-D · Accessibilità.** Preparare pose ridotte, salto immediato e testo visibile. Provare anche un incontro senza oggetto e uno spostamento per verificare il riuso dei gesti.

**Prova finale 3.1–3.3.** Confronto della stessa scena prima e dopo. Annotare ultimo gesto significativo, posizione dell’oggetto, ripresa e numero di effetti applicati. Nella revisione umana indicare per ogni lettura pronuncia, timbro, ritmo, sillabe troncate e chiarezza dell’azione. Non sostituire un giudizio mancante con un punteggio automatico.

## M04

**Partita per età.** Richiede M03. Dipende da un solo titolo originale di prova. Scelta definitiva del catalogo commerciale separata.

- **M04-A · Varianti.** Definire per 3–4, 5–6 e 7+ durata prevista, lunghezza del percorso, effetti ammessi, istruzioni e repertorio dei gesti. Convalidare destinazioni e raggiungibilità della vittoria.
- **M04-B · Tavolo.** Scegliere fascia e pedine con un adulto. Usare un soprannome facoltativo per posto, ripresa locale e opzione «Dimentica». Eliminare i riferimenti indiretti dopo una cancellazione.
- **M04-C · Presentazione.** Preparare la versione senza lettura e quella a movimento ridotto. Escludere la variante non verificata prima della schermata iniziale. Prevedere aiuto e ritorno al catalogo.
- **M04-D · Misura.** Provare lanci identici con uno, due e quattro posti, distinguendo tempo di animazione, parlato e attesa del giocatore.

**Prova finale 4.1–4.3.** Una partita per fascia e dimensione del tavolo. Confrontare i tempi con 5–10, 10–20 e 20–30 minuti. Annotare le differenze osservate e le durate reali ancora da misurare. Cercare un soprannome sintetico nei dati ammessi e vietati prima e dopo la cancellazione.

## M05

**Quattro lingue native.** Richiede M04. La lingua del mondo governa l’intera esperienza di gioco.

- **M05-A · Registro.** Inventariare chiavi, variabili, plurali, comandi, negazioni e file della guida italiana. Spostare testi dalla stampa alle etichette del lettore sperimentale. Definire il modello di [nuova lingua](WORLD-PACK.md#aggiungere-una-lingua).
- **M05-B · Localizzazione.** Una scheda per ciascuna lingua. Tradurre anche regole, indicazioni di destinazione, sottotitoli, errori, testi accessibili e suggerimenti. Revisionare gli audio e i tempi con parlanti competenti. Non dichiarare una revisione umana che manca.
- **M05-C · Ingresso vocale.** Associare varianti brevi naturali alle stesse azioni. Provare negazione, ripetizione, rumore, voce della narratrice e risposta incompatibile. Mostrare separatamente la disponibilità del modello.
- **M05-D · Estensibilità.** Installare una lingua artificiale di test con testi lunghi e lettere accentate. Rimuovere una traccia e verificare che la variante incompleta non entri nel menu.

**Prova finale 5.1–5.3.** Quattro lingue × tre fasce nelle due viste, comprese ripresa, aiuto e vittoria. Ripetere le stesse azioni in italiano e tedesco con battute di lunghezza diversa. Verificare lo stato a parità di sequenza.

## M06

**Desktop autonomo.** Richiede M05. Il riconoscimento su dispositivo resta facoltativo e il catalogo gratuito è incluso.

- **M06-A · Scelta del contenitore.** Su macOS e Windows provare microfono, audio, WebGL, permessi, funzionamento offline e chiusura pulita. Registrare requisiti di installazione, dimensioni e licenze prima della scelta.
- **M06-B · Distribuzione privata.** Due schede per i sistemi operativi. Consegnare un ingresso con un’icona e componenti inclusi. Provare su utente privo degli strumenti di sviluppo. Evitare dipendenze dal lanciatore Mac.
- **M06-C · Modelli.** Per ciascuna combinazione lingua e piattaforma documentare motore, provenienza, versione, spazio, integrità e prova di apertura. Provare interruzione, aggiornamento interrotto e rimozione. Distinguere modello indisponibile da servizio inattivo.
- **M06-D · Funzionamento.** Mostrare avanzamento, cartella e prova microfono. Passare alla voce locale solo su scelta esplicita, liberare le risorse all’uscita e gestire il caso senza pacchetto con i pulsanti.

**Prova finale 6.1–6.3.** Primo ingresso offline, installazione controllata, riavvio a rete disabilitata, turno vocale, rimozione, partita con pulsanti e controllo dei processi rimasti. Compilare la matrice Mac/Windows × quattro lingue con supporto effettivamente verificato.

## M07

**Creazione con controlli per età.** Richiede M04–M06. Usare solo fornitori simulati e il [piano di sicurezza](CONTENT-SAFETY.md).

- **M07-A · Area adulta.** Separare dettatura e gioco. Controllare il testo digitato o dettato, trattare nomi e informazioni personali e proporre la lingua rilevata. Gestire incertezza, annullamento e modifica.
- **M07-B · Piano narrativo.** Da un’ambientazione generare una configurazione ammessa, ruoli e copione. Controllare ogni battuta, le relazioni e il finale prima dei media. Provare richieste che tentano di cambiare regole o limiti.
- **M07-C · Media e combinazioni.** Verificare immagini, copertina, trascrizione di controllo della narratrice, gesti, suoni e scena assemblata. Simulare una singola risorsa respinta e una verifica indisponibile per ogni fase.
- **M07-D · Consegna.** Mostrare solo anteprime controllate. Conservare esito per versione esatta, invalidarlo dopo una modifica e rimuovere i materiali temporanei. Non consentire di ignorare un rifiuto.

**Prova finale 7.1–7.3.** Matrice di 96 casi più prove negative mirate. Conservare conteggi per canale, lingua, fascia e punto di rifiuto. Un caso inatteso blocca la consegna della variante interessata.

## M08

**Creazione locale con chiave personale.** Richiede M06 e M07. La generazione richiede rete, la partita salvata funziona offline.

- **M08-A · Custodia.** Usare chiavi fittizie nel processo desktop. Definire sessione, cancellazione e uso facoltativo del portachiavi. Ispezionare solo la presenza o assenza della chiave nei canali simulati, senza stamparla.
- **M08-B · Richieste.** Mostrare pagante, stima e possibili costi parziali. Simulare assenza di rete, chiave revocata, limite del fornitore e arresto fra due passaggi. Nessun ripiego sulla chiave del gestore.
- **M08-C · Libreria.** Applicare M07 e salvare la ricevuta locale per i byte approvati. Nessun contatore di mondi del sito. Gestire spazio insufficiente e vecchie revisioni.
- **M08-D · Voce facoltativa.** Dopo conferma del pagante collegare l’adattatore OpenAI separatamente dalla creazione. Verificare che un cambio di modalità interrompa le richieste precedenti.

**Prova finale 8.1–8.3.** Creare due mondi consecutivi con un fornitore simulato, revocare la chiave e riaprire entrambi senza rete. Nessuna chiamata al servizio crediti, nessuna chiave nei pacchetti.

## M09

**Sito e archivio privato.** Richiede M05 e M07. Preparare un ambiente di prova isolato senza distribuire infrastruttura reale.

- **M09-A · Confini.** Definire il servizio web, sessione dell’adulto, accesso al catalogo e archivi. Provare due identità fittizie, scadenza, uscita e richiesta da un altro account.
- **M09-B · Libreria.** Simulare accesso a oggetti privati, autorizzazione al download, cancellazione e gestione delle copie residue. Nessun contenuto dell’utente precedente sulla macchina condivisa dopo l’uscita.
- **M09-C · Esercizio.** Preparare piano Google Cloud, gestione credenziali, limiti, recupero, separazione degli ambienti e piano di ritorno alla revisione precedente. Simulare avvio a freddo e indisponibilità dello storage.
- **M09-D · Costo.** Aggiornare le ipotesi dell’[architettura](ARCHITECTURE.md) con dimensioni reali dei pacchetti di prova, download, utenti, durata delle richieste, prezzi regionali e cambio esplicito.

**Prova finale 9.1–9.3.** Due adulti, un mondo privato ciascuno, accessi incrociati negati anche per miniature. Ricalcolare il budget mensile pilota e a 10 volte il traffico. Esplicitare franchigie condivise, componenti escluse e azioni se il preventivo supera 20 € prima delle API.

## M10

**Ricariche, prenotazioni e rimborso interno.** Richiede M09. Tutte le operazioni sono fittizie.

- **M10-A · Unità.** Versionare separatamente tariffa voce e creazione, quota inclusa e quantità acquistate. Esporre costo e residuo nell’area adulta. Tenere gli importi in unità intere.
- **M10-B · Ricarica.** Simulare ordine e notifiche di pagamento autenticate. Verificare importo, valuta, ordine e beneficiario. Ripetere con notifiche duplicate, in ritardo o relative a un altro ordine.
- **M10-C · Consumo.** Prenotare in transazione e gestire conferma, rilascio, scadenza e rettifica. Provare concorrenza sull’ultima unità, risposta persa e processo interrotto dopo la consegna.
- **M10-D · Continuità.** Nessun acquisto dal tavolo. Al raggiungimento del limite mostrare all’adulto come ricaricare. Nessuna ricarica automatica.

**Prova finale 10.1–10.3.** Ricalcolare ogni saldo dal registro. Una singola ricarica seguita da due spese concorrenti e un riavvio deve dare la stessa disponibilità prima e dopo la riconciliazione. Verificare nessun movimento per l’uso personale desktop.

## M11

**Riconoscimento ospitato.** Richiede M07 e M10. Il sito usa la credenziale del gestore. Prove con audio esclusivamente sintetico.

- **M11-A · Sessione e limiti.** Controllare consenso, identità, quota, lingua, fase, dimensioni, frequenza e identificativo prima del fornitore. Escludere il testo della richiesta creativa dal canale di turno.
- **M11-B · Riconoscimento.** Provare comando valido, negazione, eco generata dall’app, rumore e silenzio. Rilasciare audio e trascrizione su risposta, revoca, scadenza ed errore. Verificare la risposta in ritardo dopo cambio di turno.
- **M11-C · Quota.** Riconciliare i consumi con M10, interrompere le richieste a saldo esaurito, preservare la partita e richiedere nuova attivazione dopo una ricarica.

**Prova finale 11.1–11.3.** Due sessioni indipendenti e microfoni simulati. Riprodurre una risposta duplicata, esaurire una quota e finire a pulsanti. Verificare contatori del fornitore e assenza di dati sensibili negli archivi.

## M12

**Generazione ospitata e download.** Richiede M08 e M10–M11. La prova attraversa il confine sito/desktop.

- **M12-A · Confronto.** Eseguire lo stesso scenario scritto e dettato nei due canali. Confrontare campi, lingua, fascia e verifiche previste. Le immagini possono differire.
- **M12-B · Consegna.** Collegare area adulta, preventivo, prenotazione, controlli, approvazione e pubblicazione privata. Interrompere il processo prima e dopo il cambio di stato in libreria. Ripetere con lo stesso identificativo.
- **M12-C · Esportazione.** Firmare un manifesto di prova, verificare autorizzazione e consentire il download ripetuto. Provare modifica dei byte, versione futura, risorsa mancante e archivio oltre limite.
- **M12-D · Continuità.** Installare senza sovrascrivere una revisione in uso, scollegare la rete, riprendere la partita e cancellare separatamente copia cloud e locale.

**Prova finale 12.1–12.3.** Un solo addebito simulato per il mondo consegnato, nessuno per il candidato respinto. Con account scollegato e senza credenziali sulla macchina, completare una partita in tedesco dal pacchetto verificato.

## M13

**Prova integrata e limiti del prototipo.** Richiede M06 e M12. Nessuna pubblicazione al termine.

- **M13-A · Desktop.** Ripetere M01, scena 29, importazione e rientro offline sulle due piattaforme. Annotare sistema, dispositivo, versione, tempi di apertura, memoria e ritardi visibili.
- **M13-B · Tablet.** Sul sito provare iPad e Android con orientamenti diversi, tocco vicino ai bordi, uscita in secondo piano, riattivazione audio, microfono negato e perdita di rete. Una prova su telefono stretto rileva problemi residui.
- **M13-C · Revisione.** Separare qualità delle traduzioni, naturalezza delle tracce, comprensibilità per fascia, fluidità, accessibilità e prove tecniche. Documentare quale combinazione è stata effettivamente vista e ascoltata.
- **M13-D · Decisione.** Aggiornare costi, rischi, licenze, verifiche sui fornitori e cancellazione. Elencare i difetti che impediscono una futura distribuzione e la prova necessaria per chiuderli.

**Prova finale 13.1–13.3.** Matrice delle piattaforme con prove superate, fallite o mancanti, distinta per dispositivi reali e simulati. Confrontare con il riferimento di M01 e lasciare espliciti i limiti ancora aperti.
