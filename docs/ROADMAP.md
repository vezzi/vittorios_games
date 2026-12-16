# Vittorio’s Games · Roadmap del prototipo privato

Una milestone corrisponde a un risultato dimostrabile. [Le schede di lavoro](MILESTONES.md) riportano dipendenze, perimetro e prove. [PROGRESS.md](../PROGRESS.md) contiene i risultati effettivi. Le intestazioni di secondo livello sono quelle lette da Harness Builder.

## Current milestone

**M01 · Riprodurre una partita di riferimento senza toccare la copia di famiglia**

Prima di evolvere la plancia serve una prova ripetibile del comportamento che oggi piace a Vittorio. Un manutentore deve poter confrontare una nuova versione con una partita italiana completa, anche senza microfono o servizi online. L’utente continua a usare i propri file e salvataggi come oggi.

Proporre schede solo per prove isolate, scenari sintetici e relativa documentazione. Punti di lettura in `pimpa/dist/game.js`, `app.js`, `stories.js` e `narrator.js`. Riutilizzare le suite in `pimpa/tests/` e lo scenario `voice-game.html`. Nuove prove in `tests/` fuori da `dist`. Nessun cambiamento a gioco, asset, lanciatore, modello o server. Vedi [M01](MILESTONES.md#m01) e [verifiche di partenza](BOOTSTRAP.md).

**Dimostrazione.** Due pedine, lanci noti, un arrivo alla 29, viaggio alla 5, interruzione, ripresa e vittoria. Confrontare il percorso manuale con i comandi vocali simulati. Il riferimento è il comportamento osservato, compresi i limiti della versione attuale.

- 1.1 Un controllo dalla radice esegue le quattro suite esistenti, riporta esiti e fallisce anche se manca una suite attesa. Le prove usano dati di gioco isolati e zero richieste esterne.
- 1.2 Con lo stesso ordine di lanci il percorso manuale e quello vocale simulato producono le stesse posizioni, salti di turno, giocatore attivo e vincitore. Un comando tardivo non genera un secondo lancio.
- 1.3 Ricaricando separatamente nelle fasi `walk`, `landed`, `travel`, `target` del viaggio 29 → 5 si completa un solo turno. Anche un vecchio salvataggio senza `journey` resta valido.
- 1.4 Una prova dell’ingresso reale del gioco in ambiente isolato verifica avvio, mossa, scena e ripresa con microfono negato. Un controllo prima e dopo conferma che i file di gioco restano invariati e nessun servizio avviato dalla prova rimane in ascolto.
- 1.5 Il rapporto associa la scena 29 a traccia, tempo di movimento e durata audio rilevati. Distingue il controllo automatico dalla valutazione umana di recitazione, contatto e ritmo da ripetere in M03.

Il test browser richiede un ambiente conforme a [BOOTSTRAP.md](BOOTSTRAP.md). Se manca, conservare gli esiti ottenuti e lasciare aperto il punto interessato. L’ultima scheda raccoglie prove indipendenti per tutti e cinque i punti.

## Accepted decisions

- Prototipo privato. Preservare il gioco della famiglia. Nessuna pubblicazione, chiamata a pagamento o modifica del gioco deriva dall’apertura del piano.
- Tre fasce per partita, 3–4, 5–6, 7+. Durata, guida e regia cambiano. Applicare verifiche sui contenuti per età a ingresso e risultato, prima che un bambino possa vederli.
- Italiano, inglese, svedese, tedesco. Menu nei giochi pronti. Lingua della richiesta scritta o parlata nei mondi creati. Una nuova lingua si aggiunge con risorse e prove.
- macOS e Windows per primi, iPad e tablet Android a seguire, telefoni per ultimi.
- App locale gratuita con catalogo limitato, voce locale scaricabile o OpenAI opzionale. Creazione soltanto online con chiave personale dell’adulto, senza limite di mondi del gestore.
- Sito con accesso adulto, chiave OpenAI del gestore, voce a quota ricaricabile e creazione a pagamento. Obiettivo infrastruttura Google Cloud circa 20 € al mese prima delle API. Il mondo scaricato si rigioca offline.
- Nessun profilo degli interessi. Soprannomi per partita, riuso possibile sul dispositivo. Niente registrazioni o trascrizioni persistenti del parlato. Per le prove cloud usare simulazioni e dati fittizi. Vedi [confini della prova](CONTENT-SAFETY.md).
- Lo stato del turno è indipendente da voce, lingua, movimento e connettività. Il gioco a distanza resta futuro. Le tecnologie e le soglie proposte sono distinte dai requisiti in [DECISIONS.md](../DECISIONS.md).

## Later

### M02 · Caricare un mondo senza cambiare le regole del turno

Dopo M01. Mostrare su un ingresso sperimentale separato una plancia con risorse intercambiabili e una partita riproducibile. [Schede M02](MILESTONES.md#m02).

- 2.1 Due mondi di prova condividono regole e lanci. Lo stato logico coincide a ogni azione, anche dopo un evento duplicato o fuori ordine.
- 2.2 Il lettore v1 accetta un pacchetto completo, respinge riferimenti incompleti, tipi estranei e versioni sconosciute e mantiene aperta la copia valida.
- 2.3 Il salvataggio fissa mondo, revisione, regole, lingua e fase. L’avvio di prova lascia intatta la chiave storica. Una revisione mancante non avvia spese o migrazioni implicite.

### M03 · Dare ritmo e voce alla scena della caramella

Dopo M02. Pilotare la regia sulla casella 29 in italiano prima di estenderla al catalogo. [Schede M03](MILESTONES.md#m03).

- 3.1 La scena esegue scoperta, offerta, consegna, reazione e slancio sugli istanti della battuta. La caramella ha un solo possessore e si arriva alla 5 una volta.
- 3.2 Pausa, replay, salto, audio spento, traccia mancante e movimento ridotto conservano senso, indicazione finale e turno. Gli eventi di una vecchia riproduzione vengono scartati.
- 3.3 Il confronto con M01 riporta tempi, code inattive, traccia realmente usata e testo. La traccia comune funziona con due nomi diversi. Il giudizio di ascolto rimane distinto dai tempi misurati.

### M04 · Scegliere una partita adatta all’età e al tavolo

Dopo M03. Un adulto configura un titolo di prova e può dimenticare i nomi. [Schede M04](MILESTONES.md#m04).

- 4.1 Le tre fasce selezionano varianti diverse per percorso, istruzioni e animazione. Con lanci fissati ogni variante termina. Il rapporto distingue durata simulata e tempi osservati in famiglia.
- 4.2 A 3–4 anni si può finire senza lettura. In ogni fascia pausa, salto e aiuto funzionano. Una variante inadatta o incompleta non viene proposta.
- 4.3 Cambiando partita si può scegliere se riusare i soprannomi. Dimenticarli elimina anche i messaggi derivati. Nessun campo interessi, identità infantile o nome in esportazioni e diagnostica.

### M05 · Giocare un titolo completo in quattro lingue

Dopo M04. Scegliere la lingua dal menu indipendentemente da quella dell’app. [Schede M05](MILESTONES.md#m05).

- 5.1 Per ogni fascia e lingua controllare plancia, guida, accessibilità, regole, sottotitoli e audio. Nessuna etichetta italiana residua nelle altre versioni. Il percorso geometrico rimane coerente.
- 5.2 Sinonimi, negazioni, aiuto, arresto e risposte brevi sono provati per fase. La ripresa mantiene la lingua e due lettori di lingue diverse concordano sullo stato.
- 5.3 Una quinta lingua di prova si registra senza modificare motore o schermate. Risorse mancanti impediscono la pubblicazione della variante, preservando le altre.

### M06 · Installare il gioco e la voce offline su Mac e Windows

Dopo M05. Aprire con una sola icona, scegliere una lingua e giocare senza Terminale. [Schede M06](MILESTONES.md#m06).

- 6.1 Le app di prova per macOS e Windows aprono il catalogo gratuito senza account, strumenti di sviluppo o rete. Il tavolo funziona prima del download.
- 6.2 Mostrare disponibilità, lingua, dimensione e posizione. Interruzione, pacchetto corrotto, spazio insufficiente, riprova e rimozione non danneggiano le installazioni valide.
- 6.3 A riavvio offline il modello installato riconosce i comandi di prova. Il permesso negato lascia i pulsanti. Nessun invio implicito. Uscendo si liberano microfono e processi.

### M07 · Creare in sicurezza un mondo con fornitori simulati

Dopo M04–M06. Provare lo stesso flusso per sito e desktop senza spese. [Schede M07](MILESTONES.md#m07).

- 7.1 Testo e dettatura sintetica tedeschi propongono il tedesco anche con menu italiano. Una modifica esplicita prevale. Ambiguità o lingua ignota chiedono conferma prima della generazione.
- 7.2 Superare la matrice di 96 casi e i casi negativi di [sicurezza](CONTENT-SAFETY.md). Copione, immagini, suoni, animazione e sequenza completa devono superare i controlli. Un esito incerto impedisce anche l’anteprima.
- 7.3 L’adulto può approvare o scartare. Solo la versione controllata diventa giocabile. Annullamento, errore e ripresa non conservano descrizioni, audio in ingresso o contenuti respinti.

### M08 · Generare dal desktop con la chiave personale dell’adulto

Dopo M06–M07. Provare il collegamento usando un fornitore sostitutivo. [Schede M08](MILESTONES.md#m08).

- 8.1 La chiave di prova è confinata al processo desktop. Non arriva a interfaccia web, gestore, salvataggi, pacchetti o registri. La rimozione revoca l’accesso locale.
- 8.2 Senza rete o chiave, la creazione si ferma prima della richiesta. L’adulto vede chi paga e conferma. Nessuna quota piattaforma anche per creazioni ripetute. Errori non causano nuovi tentativi pagati.
- 8.3 Il mondo approvato si riapre senza rete né chiave. Scegliendo OpenAI per i comandi si segnala il canale. Tornando alla voce locale si arresta ogni invio.

### M09 · Aprire il sito con account adulto e libreria privata

Dopo M05 e M07. Verificare su ambiente locale i confini del servizio Google Cloud. [Schede M09](MILESTONES.md#m09).

- 9.1 Due adulti di prova vedono solo le proprie risorse. Una sessione scaduta, un percorso indovinato o un cambio account non rivelano dati né consentono acquisti.
- 9.2 Il sito serve il catalogo nelle quattro lingue, non chiede chiavi e mantiene la partita sul dispositivo. La cancellazione rimuove i contenuti privati previsti senza coinvolgere altri utenti.
- 9.3 Un prospetto riproducibile separa infrastruttura, traffico, archivi, registri e API. Confronta il carico pilota e quello decuplicato con 20 € mensili. Segnala scostamenti senza distribuire servizi reali.

### M10 · Acquistare e consumare crediti di prova una volta sola

Dopo M09. Un adulto vede separatamente la disponibilità per voce e creazione. [Schede M10](MILESTONES.md#m10).

- 10.1 Due notifiche dello stesso pagamento simulato producono una sola ricarica. Notifica non valida o conferma dal solo browser non alterano il saldo.
- 10.2 Due richieste simultanee per l’ultimo credito non possono spenderlo entrambe. Prenotazione, conferma, rilascio, scadenza e riconciliazione dopo arresto sono ripetibili senza duplicati.
- 10.3 Le operazioni restano nell’area adulto. Modalità manuale e replay offline funzionano a saldo zero. La chiave personale non alimenta il registro della piattaforma.

### M11 · Usare la voce ospitata fino al termine della quota

Dopo M07 e M10. Collaudare con segmenti sintetici e risposte OpenAI simulate. [Schede M11](MILESTONES.md#m11).

- 11.1 Il server usa la propria credenziale. Solo una frase delimitata raggiunge il fornitore. Silenzio, eco, fase errata e richieste senza accesso non attivano una chiamata.
- 11.2 Dopo esaurimento si interrompono gli invii e la partita prosegue a pulsanti. Solo una ricarica adulta e una nuova attivazione consentono di riprendere la voce.
- 11.3 Ritardi, errori, cambio scheda e doppia risposta non muovono due volte. Nessuna registrazione, trascrizione o nome nei sistemi persistenti. La prova non attesta idoneità all’uso con minori.

### M12 · Comprare un mondo sul sito e portarlo offline

Dopo M08 e M10–M11. Dimostrare creazione simulata, consegna privata e trasferimento al desktop. [Schede M12](MILESTONES.md#m12).

- 12.1 A parità di descrizione, lingua e fascia i due canali offrono stesse opzioni, vincoli e formato. Il sito prenota i crediti prima della generazione e li conferma una volta alla consegna.
- 12.2 Un’interruzione, rifiuto o controllo incerto non lascia contenuti visibili o crediti bloccati. Un secondo download dello stesso mondo non lo rigenera.
- 12.3 L’importazione verifica provenienza, versione e integrità. Un pacchetto alterato lascia intatta la copia buona. Dopo il riavvio offline una partita finisce con audio e zero chiamate.

### M13 · Verificare il prototipo su desktop e tablet

Dopo M06 e M12. Provare la continuità fra dispositivi e documentare i limiti della versione privata. [Schede M13](MILESTONES.md#m13).

- 13.1 Prima su Mac e Windows, poi su iPad e tablet Android, una partita completa tollera rotazione o ridimensionamento, interruzione audio, tocco e ripresa. Distinguere dispositivi fisici ed emulati.
- 13.2 Controllare scelte lingua e fascia, movimento ridotto, sottotitoli e pulsanti senza microfono su finestre strette. Annotare i limiti dei telefoni separatamente.
- 13.3 Il resoconto distingue copertura automatica, ascolto umano, prove reali mancanti, diritti sulle risorse, costi e condizioni di riservatezza. Nessun rilascio pubblico o pagamento reale automatico.

## Open questions

- Prima di M04, quale titolo originale affiancherà la prova familiare e quante varianti includerà il catalogo gratuito?
- Prima di M06, quali modelli per lingua e sistema superano le prove di voce, occupazione e licenza? Quale contenitore desktop offre la migliore gestione del microfono?
- Prima di M08, confermare il pagamento della voce OpenAI desktop con chiave personale. Per creare mondi sul desktop la chiave personale è già una decisione.
- Prima di M10, scegliere quota inclusa, unità di addebito e prezzi in base ai costi misurati. Prima di prove esterne, verificare mercati, diritti e trattamento dei dati con ciascun fornitore.

## Deferred

Gioco remoto tra famiglie con lingue diverse, generazione interamente locale, app dedicate ai telefoni e distribuzione commerciale richiederanno piani espliciti dopo il prototipo.
