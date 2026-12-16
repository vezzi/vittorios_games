# Vittorio’s Games · Prodotto

**Destinazione del progetto, 16 dicembre 2026.** Una famiglia sceglie un’avventura, la gioca nella propria lingua e può conservarla per rigiocare senza rete. Un adulto gestisce creazione, acquisti e impostazioni. Ogni partecipante può lanciare il dado e muovere anche senza leggere o parlare.

## Product scope · Cosa comprende il prototipo

Oggi funziona il [gioco italiano](../README.md) per 1–4 persone allo stesso tavolo. La prova in famiglia ha dato un primo riscontro positivo sui comandi vocali. La qualità della voce narrante e delle animazioni richiede lavoro. La roadmap riguarda un prototipo privato. Accesso pubblico, addebiti veri e distribuzione restano fuori dalla prova.

Un **gioco** definisce regole e percorso. Un **mondo** dà al gioco ambientazione, personaggi, incontri, dialoghi e suoni. Una **partita** è una sessione con pedine, soprannomi e stato del turno. Un adulto può creare più mondi della stessa famiglia di regole e riaprire un mondo senza rigenerarlo. Al primo rilascio si usa il gioco di percorso. Nuovi giochi nascono da regole verificate o configurazioni ammesse dal motore.

## Due edizioni, una partita

| Esperienza prevista | Desktop locale | Sito ospitato |
| --- | --- | --- |
| Accesso | Apri l’app e gioca gratuitamente con un catalogo ridotto, senza account | Accede un adulto. I bambini giocano con lui, senza credenziali proprie |
| Voce in ingresso | Modello scaricabile per lingua. OpenAI facoltativo, scelto dall’adulto | OpenAI tramite il gestore. La famiglia non inserisce chiavi |
| Creazione | Connessione e chiave API personale dell’adulto. Paga il suo fornitore, nessun tetto di mondi imposto dal gioco | L’adulto acquista crediti per creare giochi o mondi. Vede il costo prima della conferma |
| Limiti della voce | Modello locale gratuito. Per OpenAI si propone la chiave personale | Quota inclusa e ricariche separate dalla creazione. A saldo zero restano i pulsanti |
| Rigiocare | Catalogo installato, creazioni personali e mondi scaricati funzionano offline | Libreria privata. Si può scaricare un mondo completo per il desktop |
| Internet assente | Nessuna generazione inizialmente. Partite e narratore installati continuano | La partita caricata conserva i comandi manuali. Nessun acquisto in attesa alla riconnessione |

La generazione ha le stesse opzioni, qualità attesa, controlli per età e formato in entrambe le edizioni. Il fornitore può imporre limiti e addebiti al titolare della chiave personale. Il gioco non raccoglie dati di carta per configurare quella chiave. Prezzi, quota iniziale e dimensione del catalogo restano da determinare.

## Tre percorsi da dimostrare

### Una famiglia sceglie un gioco pronto

1. L’adulto sceglie il titolo, una fascia per il tavolo e la lingua dal menu. Le opzioni iniziali sono italiano, inglese, svedese e tedesco.
2. Ogni giocatore sceglie pedina e soprannome facoltativo. Si possono riutilizzare i nomi dell’ultima partita sul dispositivo, cambiarli o cancellarli.
3. Il tavolo usa la lingua scelta per etichette, istruzioni, storie, guida, accessibilità e comandi. L’assenza del riconoscitore lascia disponibili voce narrante e tocchi.
4. Si sospende durante uno spostamento speciale. Al rientro la partita prosegue una sola volta dalla fase corretta.

### Un adulto inventa un mondo

Con interfaccia italiana, l’adulto scrive o detta «Ich möchte eine Reise durch einen Wald voller freundlicher Drachen». Prima di spendere vede **Deutsch**, fascia, riepilogo e modalità di pagamento. Può cambiare lingua. Se la richiesta è ambigua o la lingua non è supportata, il gioco chiede una scelta esplicita. Una parola isolata durante il turno non cambia mai lingua.

Dopo i [controlli di sicurezza](CONTENT-SAFETY.md), l’adulto vede l’anteprima e decide se conservare il mondo. Tutti gli elementi linguistici concordano. La richiesta non alimenta un profilo di interessi. Per una descrizione a voce serve una dettatura dedicata, distinta dall’ascolto dei comandi brevi.

### Dal sito al treno senza connessione

L’adulto scarica la propria avventura, la importa nell’app e vede quali componenti sono disponibili offline. A rete spenta apre il mondo, sente la guida, gioca, esce e riprende. Nessun controllo saldo, nuovo costo di creazione o accesso al sito durante la partita. I pacchetti vocali facoltativi si installano separatamente.

## Fasce selezionate per partita

Le durate sono obiettivi iniziali da misurare, senza conto alla rovescia o richiesta della data di nascita. Con età miste si propone la fascia più giovane. L’adulto può sempre ridurre movimento e suoni.

| Fascia | Durata indicativa | Regole e guida | Animazione e tono |
| --- | --- | --- | --- |
| 3–4 | 5–10 min | Tragitto breve, un gesto per volta, parola singola, conteggio, zero lettura obbligatoria | Inquadratura stabile, gesti grandi, un’azione alla volta, finale rassicurante |
| 5–6 | 10–20 min | Più tappe, causa ed effetto espliciti, brevi alternative guidate | Gesto, scambio e reazione, sorpresa leggera con soluzione visibile |
| 7+ | 20–30 min | Percorso più lungo, scelte tra opzioni sicure, anticipazione delle conseguenze | Sequenze articolate, piccoli enigmi e movimenti di camera moderati, senza contenuti adulti |

## Criteri di completamento

- **Autonomia.** Una partita completa con pulsanti, tastiera o tocco anche dopo permesso negato, errore della rete o fine credito. Microfono disattivabile separatamente dall’audio.
- **Qualità.** Azioni animate durante le battute, pause naturali, voce coerente e riascolto senza effetti duplicati. Revisione umana distinta dai controlli automatici.
- **Dispositivi.** Prima macOS e Windows, poi iPad e tablet Android. Sul telefono si controlla la fruibilità essenziale. App telefoniche dedicate e parità grafica non sono condizioni iniziali.
- **Riservatezza.** Soprannomi limitati al dispositivo, cancellazione esplicita, nessun profilo infantile. Una libreria persistente contiene il mondo scelto, con dati dell’account adulto e registrazioni contabili minime solo dove servono.
- **Sicurezza.** Nessun contenuto generato arriva al bambino prima dei controlli. Se un controllo non è disponibile si può continuare con un titolo già approvato. Nel prototipo si usano adulti, esempi sintetici e servizi simulati per i percorsi cloud.
- **Evidenza.** Per ciascuna [milestone](ROADMAP.md) conservare risultati ripetibili, eccezioni e prove su dispositivi effettivi. Le prove simulate non attestano qualità linguistica, hardware o idoneità alla distribuzione.

Il gioco remoto tra famiglie, la generazione interamente sul dispositivo e un catalogo pubblico di mondi degli utenti restano fuori dal piano attivo.
