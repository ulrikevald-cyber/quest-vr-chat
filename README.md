# QuestConnect VR

## Multiplayer Chat Platform til Meta Quest 3S

QuestConnect VR er en innovativ chatapplikation designet specifikt til Meta Quest 3S, der giver brugerne mulighed for at kommunikere med hinanden via både tekst og tale i et immersivt virtuelt miljø. Applikationen er bygget med moderne webteknologier og udnytter WebXR-standarden for at levere en problemfri VR-oplevelse direkte i headsettets browser. Med denne implementeringsmetode hostes både frontend og backend på Railway, hvilket giver en samlet og nem løsning.

---

## Funktioner

QuestConnect VR tilbyder en bred vifte af funktioner, der gør det nemt for brugere at socialisere i det virtuelle rum. Multiplayer-understøttelse tillader ubegrænset antal brugere at deltage i samme rum og interagere med hinanden i realtid. Tekstchat-funktionen giver brugerne mulighed for at skrive beskeder, der vises for alle i rummet, mens stemmechat-funktionen muliggør naturlig samtale med spatial audio, så du kan høre, hvor de andre brugere befinder sig i forhold til dig. Hver bruger repræsenteres af en unik avatar, der viser deres position, rotation og taletilstand, hvilket skaber en mere engagerende social oplevelse. VR-understøttelse via WebXR gør det muligt at bruge applikationen i immersiv tilstand på Quest 3S, hvor du kan bevæge dig rundt og interagere med miljøet på en naturlig måde.

---

## Implementering udelukkende til Railway

QuestConnect VR er designet til gratis implementering ved hjælp af Railway, som hoster både frontend og backend på én enkelt platform. Dette forenkler implementeringsprocessen betydeligt, da du kun skal konfigurere én tjeneste i stedet for to. Denne guide viser dig trin for trin, hvordan du får din applikation online med Railway.

### Forberedelse før implementering

Før du starter implementeringsprocessen, er det vigtigt at sikre, at alle dine filer er korrekt konfigureret og上传et til GitHub. Railway integrerer direkte med GitHub og trækker kode automatisk fra dit arkiv hver gang du skubber ændringer. Derfor skal dit projekt være et fuldt fungerende GitHub-arkiv, før du kan fortsætte med denne guide.

Bekræft først, at du har上传et alle nødvendige filer til GitHub ved at åbne dit arkiv i en browser. Du bør kunne se `package.json`, `server/production-server.js`, `railway.json` og alle andre konfigurationsfiler i roden af dit arkiv. Hvis noget mangler, skal du uploade de manglende filer før du fortsætter. Sørg også for, at `netlify.toml` filen er slettet, da denne ikke længere er nødvendig for denne implementeringsmetode.

 Dernæst skal du sikre, at din `railway.json` fil er korrekt konfigureret til at fortælle Railway, hvordan den skal bygge og køre din applikation. Denne fil fortæller Railway, at den skal køre `npm run build` for at kompilere frontend, og derefter `node server/production-server.js` for at starte serveren, der serverer både backend og de statiske frontend-filer.

### Oprettelse af Railway konto

Det første skridt i implementeringsprocessen er at oprette en konto på Railway. Naviger til railway.app i din webbrowser og klik på "Sign Up" knappen i øverste højre hjørne. Du vil blive præsenteret for flere muligheder for at oprette en konto, og den nemmeste metode er at bruge din GitHub-konto, da dette giver den mest problemfri integration med dine eksisterende arkiver.

Klik på "Sign up with GitHub" knappen og godkend adgangen til din GitHub-konto. Railway vil muligvis bede om tilladelse til at læse dine arkiver og organisationer. Godkend alle anmodede tilladelser for at sikre fuld funktionalitet. Efter at have godkendt adgangen, vil Railway omdirigere dig tilbage til deres platform, hvor du skal fuldføre kontoopsætningen. Du skal muligvis angive et brugernavn og bekræfte din e-mailadresse. Når kontoen er oprettet, vil du se Railway-kontrolpanelet.

### Oprettelse af nyt projekt fra GitHub

Med din konto oprettet kan du nu oprette et nyt projekt, der trækker kode fra dit GitHub-arkiv. Klik på "New Project" knappen i øverste højre del af kontrolpanelet. Railway vil præsentere dig for flere skabeloner og indstillinger for at oprette et nyt projekt, og du skal vælge den mulighed, der hedder noget i stil med "Deploy from GitHub repo" eller "GitHub Repository".

Vælg dit "quest-connect-vr" arkiv fra listen over tilgængelige arkiver. Når du har fundet det, klikker du på det for at vælge det som kilde for dit Railway-projekt. Railway vil nu begynde at analysere dit projekt for at bestemme, hvordan det skal konfigureres. Denne proces tager typisk et par minutter, og du vil se en statusindikator, der viser analysens fremskridt.

### Konfiguration af miljøvariabler

Efter at Railway har analyseret dit projekt, skal du konfigurere de miljøvariabler, som applikationen har brug for. I Railway-kontrolpanelet for dit projekt skal du finde sektionen for miljøvariabler. Denne er typisk markeret med "Variables" eller "Environment Variables" fanen.

For den samlede Railway-implementering behøver du kun at tilføje én miljøvariabel, men det anbefales at tilføje begge for fuld funktionalitet. Den første variabel du skal tilføje er `NODE_ENV`, som fortæller applikationen, at den kører i produktionstilstand. Sæt denne værdi til `production`. Den anden valgfri variabel er `FRONTEND_URL`, som kun er nødvendig, hvis du planlægger at have en separat frontend et andet sted. For den samlede Railway-implementering kan du lade denne være tom.

For at tilføje en miljøvariabel i Railway-kontrolpanelet skal du klikke på "Add Variable" knappen, indtast variabelnavnet i feltet til venstre og værdien i feltet til højre. Når du er færdig, vil Railway automatisk genstarte applikationen for at anvende de nye indstillinger.

### Implementeringsprocessen

Med miljøvariablerne konfigureret er du nu klar til at starte implementeringsprocessen. Railway vil automatisk begynde at bygge og implementere din applikation, så snart projektet er oprettet og konfigureret. Du vil se en byggeproces, der viser alle de trin, Railway udfører for at gøre din applikation klar.

Byggeprocessen starter med at installere alle de nødvendige afhængigheder fra `package.json`. Railway kører kommandoen `npm install` for at downloade og installere alle pakker, som din applikation har brug for. Dette kan tage et par minutter afhængigt af antallet af afhængigheder og din internethastighed.

Efter at afhængighederne er installeret, vil Railway køre byggekommandoen `npm run build`, som kompilerer TypeScript-koden og genererer de statiske filer i `dist/` mappen. Dette er frontend-delen af din applikation, som derefter serveres af Express-serveren.

Til sidst vil Railway køre startkommandoen `npm start`, som starter `server/production-server.js`. Denne server er nu konfigureret til at håndtere både WebSocket-forbindelser og servere de statiske frontend-filer fra `dist/` mappen. Du vil se serverloggene i Railway-kontrolpanelet.

Når byggeprocessen er fuldført, vil Railway vise en succesmeddelelse og give dig en URL til din applikation i formatet `https://dit-projekt-navn.railway.app`. Dette er din produktions-URL, som du kan bruge til at tilgå applikationen fra din Meta Quest-browser. Både frontend og backend er nu tilgængelige på denne ene URL.

### Verificering af applikationen

Efter at implementeringen er fuldført, er det vigtigt at verificere, at både frontend og backend fungerer korrekt. Den nemmeste måde at gøre dette på er at åbne din Railway-URL i en webbrowser. Du bør se QuestConnect VR-startskærmen, hvor du kan indtaste dit brugernavn og oprette eller tilslutte dig et rum.

Du kan teste serverens sundhedsslutpunkt ved at tilføje `/health` til din URL. For eksempel: `https://dit-projekt-navn.railway.app/health`. Dette vil returnere et JSON-svar med serverens status. En sund server vil returnere en status på "healthy".

For at teste WebSocket-forbindelsen kan du åbne din applikation i to forskellige browsere eller vinduer og forsøge at tilslutte til det samme rum. Hvis alt er konfigureret korrekt, vil du se avatarerne af begge brugere i realtid, og chatbeskeder vil blive synkroniseret mellem dem.

### Automatisk implementering ved ændringer

En af de store fordele ved at bruge Railway med GitHub er den automatiske implementeringsfunktion. Hver gang du skubber ændringer til dit GitHub-arkiv, vil Railway automatisk opfange ændringerne og starte en ny implementeringsproces. Dette betyder, at du ikke manuelt skal udløse implementeringer, når du opdaterer din kode.

For at udnytte denne funktion skal du blot arbejde på din kode lokalt, som du normalt ville gøre. Når du har lavet en ændring, f.eks. rettet en bug eller tilføjet en ny funktion, skal du commite og skubbe ændringerne til GitHub med de sædvanlige Git-kommandoer. Railway vil automatisk opdage den nye commit og starte en ny byggeproces.

---

## Lokal installation og kørsel

For at komme i gang med QuestConnect VR lokalt skal du først klone projektet og installere alle nødvendige afhængigheder. Åbn en terminal og naviger til projektmappen. Kør `npm install` i hovedmappen for at installere alle afhængigheder, både frontend og backend, da de nu er inkluderet i samme `package.json`. Sørg for at have Node.js version 18 eller nyere installeret på dit system.

### Kørsel af applikationen lokalt

For at køre QuestConnect VR lokalt skal du starte applikationen med `npm run dev`, som starter Vite-udviklingsserveren. Vite vil kompilere applikationen og gøre den tilgængelig på http://localhost:3000. Når applikationen kører, vil den automatisk oprette forbindelse til den lokale server på port 3001 for WebSocket-kommunikation.

Hvis du vil køre backend-serveren separat for debugging-formål, kan du køre `npm start` i en separat terminal. Dette starter kun backend-serveren på port 3001. Frontend-applikationen skal derefter konfigureres til at forbinde til denne server.

---

## Brug på Meta Quest 3S

For at bruge QuestConnect VR på din Meta Quest 3S skal du navigere til den URL, du har implementeret på Railway, i headsettets browser. For eksempel: `https://dit-projekt-navn.railway.app`. Sørg for at have en stabil internetforbindelse, da al kommunikation går via serveren.

I VR-tilstand vil du se en "Enter VR"-knap, som du kan trykke på for at starte den immersive oplevelse. Brug dine håndcontrollere til at interagere med chatinterfacet og bevæge dig rundt i det virtuelle miljø. Sørg for at give mikrofontilladelse, når browseren beder om det, da dette er nødvendigt for stemmechat-funktionen.

---

## Rum-oprettelse og -tilslutning

Når du åbner applikationen, præsenteres du for en brugervenlig menu, hvor du kan vælge at oprette et nyt rum eller tilslutte dig et eksisterende rum. For at oprette et nyt rum skal du indtaste dit ønskede brugernavn og klikke på "Opret Nyt Rum". Du vil derefter blive tildelt et unikt rum-ID på otte tegn, som du kan dele med venner eller familie. For at tilslutte et eksisterende rum skal både du og de andre brugere indtaste det samme rum-ID i feltet "Rum-ID" og klikke på "Tilslut til Rum".

---

## Brugergrænseflade

QuestConnect VR's brugergrænseflade er designet med fokus på brugervenlighed og tilgængelighed i VR-miljøet. Hovedmenuen viser tydeligt alle nødvendige inputfelter og knapper med god kontrast og store touch targets. I VR-tilstand vises rum-ID'et og antallet af tilsluttede brugere i øverste venstre hjørne af skærmen. Chatinterfacet er placeret i højre side af skærmen og følger med dig, når du bevæger dig rundt i det virtuelle miljø. Når en bruger taler, vises en animeret taleindikator over deres avatar, så du let kan se, hvem der er aktiv i samtalen.

---

## Fejlfinding

Hvis du oplever problemer med QuestConnect VR, er der flere trin, du kan tage for at fejlfinde. Hvis forbindelsen til serveren fejler, skal du kontrollere, at serveren kører korrekt, og at din firewall ikke blokerer forbindelsen til port 3001. Sørg for, at din frontend er korrekt konfigureret til at forbinde til den rigtige server-URL via `VITE_SERVER_URL` miljøvariablen. Hvis stemmechat ikke virker, skal du kontrollere, at du har givet mikrofontilladelse i headsettets indstillinger, og at din mikrofon ikke er blokeret af andre applikationer. Hvis VR-tilstanden ikke virker, skal du kontrollere, at din Quest 3S opdaterer til den nyeste version, og at WebXR understøttes i den aktuelle browser.

---

## Licens

QuestConnect VR er open source-software udgivet under MIT-licensen. Du er velkommen til at bruge, modificere og distribuere koden i henhold til licensbetingelserne.

---

**QuestConnect VR** - Bring people together in virtual reality
