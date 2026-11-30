# Projectcontext

Kathara Nova gebruikt Next.js App Router, Payload CMS en PostgreSQL. De website draait op Coolify vanaf GitHub `main`. Payload-media worden opgeslagen op een persistent volume dat in de applicatie is gekoppeld als `/app/media`.

In **Pagina content → Contact pagina → Formulier** zet de beheerder elke keuze voor ‘Waarmee kan ik je helpen?’ op een aparte regel. De volgorde uit de beheeromgeving bepaalt de volgorde op de website. De verzendroute controleert de keuze tegen de gepubliceerde lijst.

De **Locatie pagina** volgt dezelfde concept- en publicatiewerkwijze als de andere paginaglobals. De migratie legt de bestaande locatiepagina vast als eerste gepubliceerde versie.

`npm start` voert Payload-migraties uit voordat Next.js start. Bewaar voor productie-uitrol met een schemawijziging zowel de PostgreSQL-dump als het media-archief. Gebruik een afzonderlijke database voor lokale tests en voor herstelproeven.
