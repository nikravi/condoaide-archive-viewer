/*
 * CondoAide archive viewer.
 * Copyright 2026 Solutions Nicvi inc.
 * SPDX-License-Identifier: Apache-2.0
 *
 * Runs from a double-click on index.html: no server, no network, no
 * dependency. Data arrives through two global functions that the files next to
 * this one call: condoaideArchive(index) and condoaideDonnees(table, part,
 * rows, signature). Everything from the archive is written with textContent, never as
 * HTML, and links only point to paths the archive's own index lists.
 */
(function () {
  'use strict';

  const TEXT = {
    fr: {
      produced: 'Archive produite',
      readOnly: 'Lecture seule',
      search: 'Rechercher dans l’archive',
      searchHint: 'Nom, titre, montant, date…',
      sections: 'Sections',
      home: 'Aperçu',
      allTables: 'Toutes les tables',
      notIncluded: 'Non inclus',
      rows: (n) => `${count(n)} ${n > 1 ? 'lignes' : 'ligne'}`,
      results: (n) => `${count(n)} ${n > 1 ? 'résultats' : 'résultat'}`,
      seeAll: (n) => `Voir les ${count(n)} résultats`,
      searching: (done, total) =>
        `Recherche en cours : ${done} tables sur ${total}`,
      nothing: (q) => `Aucun résultat pour « ${q} ».`,
      nothingHint:
        'La recherche ignore les accents et les majuscules. Elle porte sur les données et les titres, pas sur le contenu des fichiers PDF.',
      typeMore: 'Tapez au moins deux caractères.',
      unread: (n) =>
        n > 1
          ? `${n} tables n’ont pas pu être lues : les résultats sont incomplets.`
          : 'Une table n’a pas pu être lue : les résultats sont incomplets.',
      loading: 'Lecture des données…',
      empty: 'Aucune ligne dans cette archive.',
      emptyFilter: (q) => `Aucune ligne ne contient « ${q} ».`,
      filter: 'Filtrer cette liste',
      clear: 'Effacer le filtre',
      unreadable: 'Ces données n’ont pas pu être lues.',
      unreadableHint:
        'Si l’archive est un fichier .zip, extrayez tout son contenu avant d’ouvrir cette page. Si elle vient d’un espace synchronisé (OneDrive, Google Drive), attendez la fin de la synchronisation, puis rouvrez la page.',
      mismatch: (got, expected) =>
        `Cette liste compte ${count(got)} lignes au lieu de ${count(expected)}. La synchronisation de l’archive n’est peut-être pas terminée.`,
      details: 'Détails',
      show: 'Afficher les détails',
      previous: 'Précédent',
      next: 'Suivant',
      range: (a, b, n) => `${count(a)} à ${count(b)} sur ${count(n)}`,
      file: 'Fichier',
      open: 'Ouvrir',
      noFile: 'Fichier non inclus',
      deleted: 'supprimé',
      omitted: (n) =>
        n > 1
          ? `${n} champs sont omis de l’archive pour des raisons de sécurité.`
          : 'Un champ est omis de l’archive pour des raisons de sécurité.',
      hidden: (n) =>
        n > 1
          ? `${count(n)} lignes supprimées ou en brouillon ne sont pas affichées ici. Elles restent dans « Toutes les tables ».`
          : 'Une ligne supprimée ou en brouillon n’est pas affichée ici. Elle reste dans « Toutes les tables ».',
      json: 'Fichier JSON',
      workbook: 'Classeur Excel',
      emptyTables: (n) => (n > 1 ? `${n} tables vides` : 'Une table vide'),
      intro:
        'Cette page affiche le contenu de l’archive du syndicat. Rien n’est envoyé sur Internet et rien ne peut être modifié.',
      mailOff: 'Le conseil n’a pas inclus le courriel dans cette archive.',
      mediaOff:
        'Les enregistrements audio et vidéo ne sont pas inclus dans cette archive.',
      excludedIntro:
        'Ces données existent dans CondoAide, mais ne font pas partie de l’archive.',
      byChoice: 'Option non cochée',
      byDesign: 'Exclus de toutes les archives',
      yes: 'Oui',
      no: 'Non',
      formats: 'Autres façons de lire l’archive',
      formatsText:
        'Les mêmes données se trouvent dans des classeurs Excel (dossier lisible) et dans des fichiers JSON (dossier tables).',
      readme: 'Lire LISEZ-MOI.txt',
      deadlines: 'Échéances de conservation',
      table: 'Table',
    },
    en: {
      produced: 'Archive produced',
      readOnly: 'Read only',
      search: 'Search the archive',
      searchHint: 'Name, title, amount, date…',
      sections: 'Sections',
      home: 'Overview',
      allTables: 'All tables',
      notIncluded: 'Not included',
      rows: (n) => `${count(n)} ${n === 1 ? 'row' : 'rows'}`,
      results: (n) => `${count(n)} ${n === 1 ? 'result' : 'results'}`,
      seeAll: (n) => `See all ${count(n)} results`,
      searching: (done, total) => `Searching: ${done} of ${total} tables`,
      nothing: (q) => `No results for “${q}”.`,
      nothingHint:
        'Search ignores accents and capital letters. It covers the data and titles, not the contents of PDF files.',
      typeMore: 'Type at least two characters.',
      unread: (n) =>
        n === 1
          ? 'One table could not be read, so the results are incomplete.'
          : `${n} tables could not be read, so the results are incomplete.`,
      loading: 'Reading the data…',
      empty: 'No rows in this archive.',
      emptyFilter: (q) => `No row contains “${q}”.`,
      filter: 'Filter this list',
      clear: 'Clear the filter',
      unreadable: 'This data could not be read.',
      unreadableHint:
        'If the archive is a .zip file, extract everything before opening this page. If it comes from a synced folder (OneDrive, Google Drive), wait for the sync to finish, then reopen the page.',
      mismatch: (got, expected) =>
        `This list has ${count(got)} rows instead of ${count(expected)}. The archive may still be syncing.`,
      details: 'Details',
      show: 'Show details',
      previous: 'Previous',
      next: 'Next',
      range: (a, b, n) => `${count(a)} to ${count(b)} of ${count(n)}`,
      file: 'File',
      open: 'Open',
      noFile: 'File not included',
      deleted: 'deleted',
      omitted: (n) =>
        n === 1
          ? 'One field is left out of the archive for security reasons.'
          : `${n} fields are left out of the archive for security reasons.`,
      hidden: (n) =>
        n === 1
          ? 'One deleted or draft row is not shown here. It is still under “All tables”.'
          : `${count(n)} deleted or draft rows are not shown here. They are still under “All tables”.`,
      json: 'JSON file',
      workbook: 'Excel workbook',
      emptyTables: (n) => (n === 1 ? 'One empty table' : `${n} empty tables`),
      intro:
        'This page shows the contents of the syndicate’s archive. Nothing is sent over the Internet and nothing can be changed.',
      mailOff: 'The board did not include email in this archive.',
      mediaOff: 'Audio and video recordings are not included in this archive.',
      excludedIntro:
        'This data exists in CondoAide but is not part of the archive.',
      byChoice: 'Option not selected',
      byDesign: 'Left out of every archive',
      yes: 'Yes',
      no: 'No',
      formats: 'Other ways to read the archive',
      formatsText:
        'The same data is in Excel workbooks (lisible folder) and in JSON files (tables folder).',
      readme: 'Read LISEZ-MOI.txt',
      deadlines: 'Retention deadlines',
      table: 'Table',
    },
  };

  // Stored codes, as the main lists show them. An unknown code is shown as is.
  const CODES = {
    owner: ['Copropriétaire', 'Co-owner'],
    primary_owner: ['Copropriétaire', 'Co-owner'],
    secondary_owner: ['Copropriétaire', 'Co-owner'],
    renter: ['Locataire', 'Tenant'],
    occupant: ['Occupant', 'Occupant'],
    income: ['Revenu', 'Income'],
    expense: ['Dépense', 'Expense'],
    transfer: ['Virement', 'Transfer'],
    adjustment: ['Ajustement', 'Adjustment'],
    operations: ['Fonctionnement', 'Operating'],
    reserve: ['Prévoyance', 'Contingency'],
    self_insurance: ['Autoassurance', 'Self-insurance'],
    pending: ['En attente', 'Pending'],
    completed: ['Terminé', 'Completed'],
    failed: ['Échoué', 'Failed'],
    cancelled: ['Annulé', 'Cancelled'],
    draft: ['Brouillon', 'Draft'],
    approved: ['Approuvé', 'Approved'],
    agm: ['Assemblée annuelle', 'Annual meeting'],
    age: ['Assemblée extraordinaire', 'Special meeting'],
    rca: ['Réunion du conseil', 'Board meeting'],
    assembly: ['Assemblée', 'General meeting'],
    board: ['Conseil', 'Board'],
    convened: ['Convoquée', 'Convened'],
    in_progress: ['En cours', 'In progress'],
    scheduled: ['Planifié', 'Scheduled'],
    active: ['Actif', 'Active'],
    closed: ['Fermé', 'Closed'],
    generated: ['Produit', 'Generated'],
    signing: ['En signature', 'Being signed'],
    signed: ['Signé', 'Signed'],
    sent: ['Envoyé', 'Sent'],
    final: ['Final', 'Final'],
    building: ['Immeuble', 'Building'],
    liability: ['Responsabilité', 'Liability'],
    directors: ['Administrateurs', 'Directors'],
    other: ['Autre', 'Other'],
    operational: ['En service', 'Operational'],
    needs_attention: ['À surveiller', 'Needs attention'],
    repair_scheduled: ['Réparation prévue', 'Repair scheduled'],
    out_of_service: ['Hors service', 'Out of service'],
    replaced: ['Remplacé', 'Replaced'],
    backlog: ['À planifier', 'Backlog'],
    executed: ['Exécuté', 'Carried out'],
    done: ['Terminé', 'Done'],
    answered: ['Répondu', 'Answered'],
    resolved: ['Résolu', 'Resolved'],
    open: ['Ouvert', 'Open'],
    in_repair: ['En réparation', 'Under repair'],
    maintenance: ['Entretien', 'Maintenance'],
    complaint: ['Plainte', 'Complaint'],
    charges: ['Charges', 'Charges'],
    documents: ['Documents', 'Documents'],
    general: ['Général', 'General'],
    work_authorization: ['Autorisation de travaux', 'Work authorization'],
    registry_access: ['Accès au registre', 'Registre access'],
    personal_information: ['Renseignements personnels', 'Personal information'],
    str_authorization: ['Hébergement touristique', 'Short-term rental'],
    attestation: ['Attestation', 'Certificate'],
    minor: ['Mineur', 'Minor'],
    moderate: ['Modéré', 'Moderate'],
    major: ['Majeur', 'Major'],
  };

  // What names a row that another table points to.
  const NAMES = {
    units: 'unit_number',
    buildings: 'name',
    budgets: 'fiscal_year',
    contractors: 'company_name',
    building_components: 'name',
    legal_entities: 'legal_name',
    assemblies: 'title',
    unit_obligations: 'name_fr',
  };

  const col = (field, fr, en, kind, extra) => ({
    field,
    fr,
    en,
    kind,
    ...extra,
  });
  const ref = (field, fr, en, table) => ({ field, fr, en, kind: 'ref', table });
  const doc = (field) => ({ field, fr: 'Fichier', en: 'File', kind: 'doc' });
  const files = { field: null, fr: 'Fichier', en: 'File', kind: 'files' };

  // The main records, in the order of the menu. `sort` starts with "-" to put
  // the newest first.
  const GROUPS = [
    {
      fr: 'Registre',
      en: 'Registre',
      views: [
        {
          id: 'personnes',
          fr: 'Copropriétaires et occupants',
          en: 'Co-owners and occupants',
          table: 'unit_owners',
          sort: 'unit_id',
          columns: [
            col('user_id', 'Nom', 'Name', 'person'),
            ref('unit_id', 'Partie privative', 'Unit', 'units'),
            col('occupant_role', 'Rôle', 'Role', 'code'),
            col('user_id', 'Courriel', 'Email', 'person', { of: 'email' }),
            col('user_id', 'Téléphone', 'Phone', 'person', { of: 'phone' }),
            ref(
              'legal_entity_id',
              'Personne morale',
              'Legal entity',
              'legal_entities',
            ),
            col('start_date', 'Depuis', 'Since', 'date'),
            col('end_date', 'Jusqu’au', 'Until', 'date'),
          ],
        },
        {
          id: 'unites',
          fr: 'Parties privatives',
          en: 'Units',
          table: 'units',
          sort: 'unit_number',
          columns: [
            col('unit_number', 'Numéro', 'Number'),
            ref('building_id', 'Bâtiment', 'Building', 'buildings'),
            col('floor', 'Étage', 'Floor'),
            col('fraction_percentage', 'Quote-part (%)', 'Share (%)', 'number'),
            col('cadastral_lot', 'Lot', 'Lot'),
            col('parking', 'Stationnement', 'Parking'),
            col('storage', 'Rangement', 'Storage'),
          ],
        },
        { id: 'documents', fr: 'Documents', en: 'Documents', documents: true },
        {
          id: 'attestations',
          fr: 'Attestations',
          en: 'Certificates',
          table: 'attestations',
          hide: ['deleted_at'],
          sort: '-created_at',
          columns: [
            col('created_at', 'Date', 'Date', 'datetime'),
            ref('unit_id', 'Partie privative', 'Unit', 'units'),
            col('status', 'État', 'Status', 'code'),
            files,
          ],
        },
      ],
    },
    {
      fr: 'Finances',
      en: 'Finances',
      views: [
        {
          id: 'operations',
          fr: 'Opérations',
          en: 'Transactions',
          table: 'transactions',
          sort: '-transaction_date',
          hide: ['is_deleted', 'is_draft'],
          columns: [
            col('transaction_date', 'Date', 'Date', 'date'),
            col('description', 'Description', 'Description'),
            col('type', 'Type', 'Type', 'code'),
            col('fund', 'Fonds', 'Fund', 'code'),
            ref('unit_id', 'Partie privative', 'Unit', 'units'),
            col('status', 'État', 'Status', 'code'),
            col('amount', 'Montant', 'Amount', 'money', { sign: 'direction' }),
          ],
        },
        {
          id: 'budget',
          fr: 'Postes du budget',
          en: 'Budget lines',
          table: 'budget_expenses',
          sort: '-budget_id',
          columns: [
            ref('budget_id', 'Exercice', 'Fiscal year', 'budgets'),
            col('category_fr', 'Poste', 'Line', null, {
              enField: 'category_en',
            }),
            col('fund', 'Fonds', 'Fund', 'code'),
            col('amount', 'Montant', 'Amount', 'money'),
          ],
        },
        {
          id: 'cotisations',
          fr: 'Cotisations attendues',
          en: 'Expected contributions',
          table: 'expected_payments',
          sort: '-due_date',
          columns: [
            col('due_date', 'Échéance', 'Due', 'date'),
            ref('unit_id', 'Partie privative', 'Unit', 'units'),
            col('expected_amount', 'Montant', 'Amount', 'money'),
          ],
        },
      ],
    },
    {
      fr: 'Assemblées',
      en: 'Meetings',
      views: [
        {
          id: 'assemblees',
          fr: 'Assemblées et réunions',
          en: 'Meetings',
          table: 'assemblies',
          sort: '-scheduled_at',
          columns: [
            col('scheduled_at', 'Date', 'Date', 'datetime'),
            col('title', 'Titre', 'Title'),
            col('type', 'Type', 'Type', 'code'),
            col('location', 'Lieu', 'Place'),
            col('status', 'État', 'Status', 'code'),
          ],
        },
        {
          id: 'proces-verbaux',
          fr: 'Procès-verbaux',
          en: 'Minutes',
          table: 'pv_minutes',
          sort: '-meeting_date',
          columns: [
            col('meeting_date', 'Date', 'Date', 'date'),
            col('pv_type', 'Type', 'Type', 'code'),
            col('chair_name', 'Présidence', 'Chair'),
            col('secretary_name', 'Secrétaire', 'Secretary'),
            col('status', 'État', 'Status', 'code'),
            doc('registry_document_id'),
          ],
        },
        {
          id: 'votes',
          fr: 'Votes',
          en: 'Votes',
          table: 'votes',
          sort: '-start_datetime',
          columns: [
            col('start_datetime', 'Début', 'Start', 'datetime'),
            col('title', 'Question', 'Question'),
            col('status', 'État', 'Status', 'code'),
            col('vote_passed', 'Adopté', 'Passed', 'boolean'),
          ],
        },
      ],
    },
    {
      fr: 'Immeuble',
      en: 'Building',
      views: [
        {
          id: 'composants',
          fr: 'Composants',
          en: 'Components',
          table: 'building_components',
          sort: 'name',
          columns: [
            col('name', 'Nom', 'Name'),
            col('location', 'Emplacement', 'Location'),
            col('install_date', 'Installation', 'Installed', 'date'),
            col(
              'expected_replacement_year',
              'Remplacement prévu',
              'Replacement due',
            ),
            col('status', 'État', 'Status', 'code'),
          ],
        },
        {
          id: 'entretiens',
          fr: 'Entretiens effectués',
          en: 'Maintenance done',
          table: 'maintenance_logs',
          sort: '-performed_date',
          columns: [
            col('performed_date', 'Date', 'Date', 'date'),
            col('title', 'Titre', 'Title'),
            ref(
              'component_id',
              'Composant',
              'Component',
              'building_components',
            ),
            ref('contractor_id', 'Entrepreneur', 'Contractor', 'contractors'),
            col('cost', 'Coût', 'Cost', 'money'),
            files,
          ],
        },
        {
          id: 'entretiens-prevus',
          fr: 'Entretiens prévus',
          en: 'Planned maintenance',
          table: 'maintenance_schedules',
          sort: 'next_due_date',
          columns: [
            col('next_due_date', 'Prochaine échéance', 'Next due', 'date'),
            col('task_name', 'Tâche', 'Task'),
            ref(
              'component_id',
              'Composant',
              'Component',
              'building_components',
            ),
            col('last_performed_date', 'Dernière fois', 'Last done', 'date'),
          ],
        },
        {
          id: 'travaux',
          fr: 'Travaux',
          en: 'Work orders',
          table: 'work_orders',
          sort: '-created_at',
          columns: [
            col('created_at', 'Créé le', 'Created', 'datetime'),
            col('title', 'Titre', 'Title'),
            col('status', 'État', 'Status', 'code'),
            ref('contractor_id', 'Entrepreneur', 'Contractor', 'contractors'),
            col('actual_cost', 'Coût', 'Cost', 'money'),
          ],
        },
        {
          id: 'entrepreneurs',
          fr: 'Entrepreneurs et fournisseurs',
          en: 'Contractors and suppliers',
          table: 'contractors',
          sort: 'company_name',
          columns: [
            col('company_name', 'Entreprise', 'Company'),
            col('specialty', 'Spécialité', 'Specialty'),
            col('contact_name', 'Contact', 'Contact'),
            col('phone', 'Téléphone', 'Phone'),
            col('email', 'Courriel', 'Email'),
          ],
        },
        {
          id: 'sinistres',
          fr: 'Sinistres',
          en: 'Claims',
          table: 'sinistres',
          hide: ['deleted_at'],
          sort: '-incident_date',
          columns: [
            col('incident_date', 'Date', 'Date', 'date'),
            col('title', 'Titre', 'Title'),
            col('severity', 'Gravité', 'Severity', 'code'),
            col('status', 'État', 'Status', 'code'),
            col('actual_cost', 'Coût', 'Cost', 'money'),
          ],
        },
      ],
    },
    {
      fr: 'Obligations',
      en: 'Obligations',
      views: [
        {
          id: 'obligations',
          fr: 'Obligations des copropriétaires',
          en: 'Co-owner obligations',
          table: 'unit_obligations',
          hide: ['deleted_at'],
          sort: 'name_fr',
          columns: [
            col('name_fr', 'Nom', 'Name', null, { enField: 'name_en' }),
            col('description', 'Description', 'Description'),
            col('is_active', 'Active', 'Active', 'boolean'),
          ],
        },
        {
          id: 'assurances',
          fr: 'Assurances du syndicat',
          en: 'Syndicate insurance',
          table: 'insurance_policies',
          sort: '-expiry_date',
          columns: [
            col('policy_type', 'Type', 'Type', 'code'),
            col('insurer_name', 'Assureur', 'Insurer'),
            col('policy_number', 'Police', 'Policy'),
            col('coverage_amount', 'Couverture', 'Coverage', 'money'),
            col('expiry_date', 'Expiration', 'Expiry', 'date'),
            doc('document_id'),
          ],
        },
      ],
    },
    {
      fr: 'Communications',
      en: 'Communications',
      views: [
        {
          id: 'demandes',
          fr: 'Demandes',
          en: 'Requests',
          table: 'requests',
          sort: '-created_at',
          columns: [
            col('created_at', 'Date', 'Date', 'datetime'),
            col('subject', 'Sujet', 'Subject'),
            col('category', 'Catégorie', 'Category', 'code'),
            ref('unit_id', 'Partie privative', 'Unit', 'units'),
            col('status', 'État', 'Status', 'code'),
            files,
          ],
        },
        {
          id: 'annonces',
          fr: 'Annonces',
          en: 'Announcements',
          table: 'messages',
          hide: ['deleted_at'],
          sort: '-created_at',
          columns: [
            col('created_at', 'Date', 'Date', 'datetime'),
            col('title', 'Titre', 'Title'),
            col('is_published', 'Publiée', 'Published', 'boolean'),
          ],
        },
        {
          id: 'courriels-recus',
          fr: 'Courriels reçus',
          en: 'Email received',
          table: 'inbound_messages',
          mail: true,
          sort: '-received_at',
          columns: [
            col('received_at', 'Reçu', 'Received', 'datetime'),
            col('from_name', 'De', 'From'),
            col('from_address', 'Adresse', 'Address'),
            col('subject', 'Objet', 'Subject'),
            files,
          ],
        },
        {
          id: 'courriels-envoyes',
          fr: 'Courriels envoyés',
          en: 'Email sent',
          table: 'sent_messages',
          mail: true,
          sort: '-created_at',
          columns: [
            col('created_at', 'Envoyé', 'Sent', 'datetime'),
            col('subject', 'Objet', 'Subject'),
            col('distribution_list_name', 'Liste', 'List'),
            files,
          ],
        },
      ],
    },
  ];

  const PAGE_SIZE = 100;
  const SAMPLE = 5;
  // Parts are about 2 MiB each.
  const CACHE_PARTS = 40;

  const html = document.documentElement;
  html.classList.add('lecteur-pret');

  let archive;
  let T = TEXT.fr;
  let language = 0;
  let locale = 'fr-CA';
  let numbers;
  let money;
  let moments;
  let main;
  let menu;
  let searchBox;
  let run = 0;
  let searchTimer;
  const wide = window.matchMedia('(min-width: 801px)');
  const tables = new Map();
  const people = new Map();
  const documents = new Map();
  const views = new Map();

  const say = (item) => (language ? item.en : item.fr);
  const count = (n) => numbers.format(n);

  /* ---------- Data files ---------- */

  const waiting = new Map();
  const cache = new Map();
  let cachedParts = 0;

  window.condoaideArchive = (index) => {
    archive = index;
  };
  window.condoaideDonnees = (table, part, rows, signature) => {
    // Written with other columns: the folder is still syncing.
    if (tables.get(table)?.signature === signature)
      waiting.get(`${table}.${part}`)?.(rows);
  };

  function script(path, key) {
    return new Promise((resolve, reject) => {
      const element = document.createElement('script');
      let received;
      if (key) waiting.set(key, (rows) => (received = rows));
      const finish = (failed) => {
        waiting.delete(key);
        element.remove();
        if (failed || (key && !received)) reject(new Error(path));
        else resolve(received);
      };
      element.onload = () => finish(false);
      element.onerror = () => finish(true);
      element.src = href(path);
      document.head.append(element);
    });
  }

  /** One table's rows. The least recently used tables make room for others. */
  function load(table) {
    const known = cache.get(table.name);
    if (known) {
      cache.delete(table.name);
      cache.set(table.name, known);
      return known;
    }
    const rows = (async () => {
      const all = [];
      for (let part = 1; part <= table.parts; part++)
        for (const row of await script(
          `consultation/${table.name}.${part}.js`,
          `${table.name}.${part}`,
        ))
          all.push(row);
      return all;
    })();
    cache.set(table.name, rows);
    cachedParts += table.parts;
    for (const name of cache.keys()) {
      if (cachedParts <= CACHE_PARTS || name === table.name) break;
      cache.delete(name);
      cachedParts -= tables.get(name).parts;
    }
    rows.catch(() => {
      if (cache.get(table.name) !== rows) return;
      cache.delete(table.name);
      cachedParts -= table.parts;
    });
    return rows;
  }

  /** id -> name, for the tables a list points to. */
  async function references(columns) {
    const names = new Map();
    for (const { kind, table: name } of columns) {
      if (kind !== 'ref' || names.has(name)) continue;
      const table = tables.get(name);
      const values = new Map();
      names.set(name, values);
      if (!table) continue;
      try {
        const id = table.at.id;
        const label = table.at[NAMES[name]];
        for (const row of await load(table)) values.set(row[id], row[label]);
      } catch {
        // The list still shows; the identifier stands in for the name.
      }
    }
    return names;
  }

  /* ---------- Values ---------- */

  const href = (path) => path.split('/').map(encodeURIComponent).join('/');

  const fold = (value) =>
    String(value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/\u2212/g, '-')
      .replace(/[\u00a0\u202f]/g, ' ')
      // 3 500,00 and 3,500.00 are both 3500.00; "101 2026" stays two numbers.
      .replace(/\b[1-9]\d{0,2}(?:[ ,]\d{3})+(?!\d)/g, (number) =>
        number.replace(/[ ,]/g, ''),
      )
      .replace(/(\d),(?=\d{1,2}(?!\d))/g, '$1.')
      .toLowerCase();

  /**
   * The words to find. "101 200" may be one number or two, so each reading is
   * a list of its own and a row matches when either list is all there.
   */
  function words(query) {
    const split = (text) => text.split(/\s+/).filter(Boolean);
    const bare = query.replace(/\$/g, ' ');
    const joined = split(fold(bare));
    const apart = split(bare).flatMap((word) => split(fold(word)));
    return joined.length === apart.length || /\d[.,]\d{2}(?!\d)/.test(bare)
      ? [joined]
      : [joined, apart];
  }

  function moment(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : moments.format(date);
  }

  // French archives carry the date in words; English ones an ISO timestamp.
  const producedAt = () =>
    /^\d{4}-\d\d-\d\dT/.test(archive.producedAt)
      ? moment(archive.producedAt)
      : archive.producedAt;

  function plain(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'boolean') return value ? T.yes : T.no;
    if (typeof value === 'object') return JSON.stringify(value, null, 2);
    return String(value);
  }

  const rowId = (table, row) =>
    table.key.map((field) => plain(row[table.at[field]])).join('_');

  function cellText(column, row, table, names) {
    const at =
      language && column.enField && row[table.at[column.enField]]
        ? column.enField
        : column.field;
    const value = row[table.at[at]];
    if (value === null || value === undefined || value === '') return '';
    switch (column.kind) {
      case 'person': {
        const person = people.get(value);
        return person ? (person[column.of ?? 'name'] ?? '') : '';
      }
      case 'ref':
        return plain(names.get(column.table)?.get(value) ?? '');
      case 'code':
        return CODES[value]?.[language] ?? String(value);
      case 'datetime':
        return moment(value);
      case 'number':
        return Number.isFinite(Number(value))
          ? new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format(
              value,
            )
          : String(value);
      case 'money': {
        const amount = Number(value);
        if (!Number.isFinite(amount)) return String(value);
        const out = column.sign && row[table.at[column.sign]] === 'out';
        return money.format(out ? -Math.abs(amount) : amount);
      }
      default:
        return plain(value);
    }
  }

  /** Everything a person could type to find this row, folded once. */
  function rowText(table, row, names, columns) {
    const parts = [];
    table.fields.forEach((field, i) => {
      const value = row[i];
      if (value === null || value === '' || field.name === 'search_vector')
        return;
      const person = field.type === 'string' && people.get(value);
      if (person)
        parts.push(
          person.name,
          person.email,
          person.phone,
          person.phone_secondary,
        );
      else if (typeof value === 'object') parts.push(JSON.stringify(value));
      // The day a reader sees, not the UTC one the archive stores.
      else if (field.type === 'datetime') parts.push(moment(value));
      else if (typeof value !== 'boolean') parts.push(value);
    });
    for (const column of columns ?? [])
      if (['ref', 'code', 'money', 'number'].includes(column.kind))
        parts.push(cellText(column, row, table, names));
    return fold(parts.filter(Boolean).join('\n'));
  }

  const matches = (text, readings) =>
    readings.some((terms) => terms.every((term) => text.includes(term)));

  // Identifiers and bookkeeping: useful, but never what a reader looks for first.
  const technical =
    /^(id|account_id|search_vector|created_by|updated_by|updated_at)$|_id$/;

  /* ---------- Page pieces ---------- */

  function h(tag, attributes, ...children) {
    const element = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes ?? {})) {
      if (value === undefined || value === null || value === false) continue;
      if (name.startsWith('on')) element.addEventListener(name.slice(2), value);
      else element.setAttribute(name, value === true ? '' : value);
    }
    element.append(
      ...children.flat(Infinity).filter((c) => c !== null && c !== undefined),
    );
    return element;
  }

  // Any other type is named, not linked: a browser might run what is inside.
  const inert =
    /\.(?:pdf|png|jpe?g|gif|webp|heic|heif|bmp|tiff?|avif|txt|csv|json|eml|msg|rtf|docx?|xls[xm]?|pptx?|od[tsp]|zip|mp[34]|m4[av]|mov|webm|ogg|wav|aac|ics|vcf)$/i;

  const link = (path, text) =>
    inert.test(path) ? anchor(path, text) : h('span', {}, `${text} (${path})`);

  const anchor = (path, text) =>
    h('a', { href: href(path), target: '_blank', rel: 'noopener' }, text);

  const notice = (text, hint) =>
    h(
      'div',
      { class: 'avis', role: 'status' },
      h('p', {}, text),
      hint ? h('p', {}, hint) : null,
    );

  const failure = () =>
    h(
      'div',
      { class: 'avis erreur', role: 'alert' },
      h('p', {}, T.unreadable),
      h('p', {}, T.unreadableHint),
    );

  function route(kind, id, options) {
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(options ?? {}))
      if (value) query.set(name, value);
    const suffix = query.toString();
    return `#/${kind}${id ? `/${encodeURIComponent(id)}` : ''}${suffix ? `?${suffix}` : ''}`;
  }

  function show(title, ...children) {
    const heading = h('h1', { tabindex: '-1' }, title);
    main.replaceChildren(heading, ...children.filter(Boolean));
    document.title = `${title} - ${archive.name}`;
    return heading;
  }

  function fileLinks(paths) {
    return paths.map((path) =>
      link(path, `${T.open} ${path.split('/').pop()}`),
    );
  }

  function cell(column, row, table, names) {
    if (column.kind === 'files') {
      const paths = archive.files[table.name]?.[rowId(table, row)] ?? [];
      return paths.length
        ? h('span', { class: 'fichiers' }, fileLinks(paths))
        : '';
    }
    if (column.kind === 'doc') {
      const id = row[table.at[column.field]];
      if (!id) return '';
      const path = documents.get(id)?.path;
      return path
        ? link(path, T.open)
        : h('span', { class: 'discret' }, T.noFile);
    }
    return cellText(column, row, table, names);
  }

  const cellClass = (column) =>
    ['money', 'number'].includes(column.kind)
      ? 'montant'
      : ['date', 'datetime'].includes(column.kind)
        ? 'date'
        : null;

  function details(table, row, names) {
    const list = h('dl', {});
    const last = (field) => (technical.test(field.name) ? 1 : 0);
    const ordered = [...table.fields].sort((a, b) => last(a) - last(b));
    ordered.forEach((field) => {
      const i = table.at[field.name];
      const value = row[i];
      if (value === null || value === '' || field.name === 'search_vector')
        return;
      const person = field.type === 'string' && people.get(value);
      const known = [...names.values()].find((values) => values.has(value));
      const text = person
        ? (person.name ?? plain(value))
        : known
          ? plain(known.get(value))
          : field.type === 'datetime'
            ? moment(value)
            : plain(value);
      list.append(h('dt', {}, field.title), h('dd', {}, text));
    });
    const paths = archive.files[table.name]?.[rowId(table, row)];
    if (paths)
      list.append(
        h('dt', {}, T.file),
        h('dd', { class: 'fichiers' }, fileLinks(paths)),
      );
    return list;
  }

  /* ---------- Lists ---------- */

  // Without a chosen list, a table shows its first fields that hold something.
  function firstColumns(table, rows) {
    const filled = table.fields.filter(
      (field, i) =>
        !technical.test(field.name) &&
        field.type !== 'any' &&
        rows.slice(0, 200).some((row) => row[i] !== null && row[i] !== ''),
    );
    const usable = filled.length ? filled : table.fields;
    return usable.slice(0, 6).map((field) => ({
      field: field.name,
      fr: field.title,
      en: field.title,
      kind: field.type === 'datetime' ? 'datetime' : null,
    }));
  }

  function sorter(table, columns, names, order) {
    const descending = order.startsWith('-');
    const field = order.replace(/^-/, '');
    const index = columns.findIndex(
      (column, i) => `${column.field}.${i}` === field,
    );
    const column =
      index < 0 ? columns.find((c) => c.field === field) : columns[index];
    const type = table.fields[table.at[field.replace(/\.\d+$/, '')]]?.type;
    const numeric =
      ['money', 'number'].includes(column?.kind) ||
      ['number', 'integer'].includes(type);
    const read = (row) => {
      const value = row[table.at[column?.field ?? field]];
      if (value === null || value === undefined || value === '') return null;
      if (numeric) {
        const out = column?.sign && row[table.at[column.sign]] === 'out';
        return out ? -Math.abs(Number(value)) : Number(value);
      }
      if (column && ['person', 'ref', 'code'].includes(column.kind))
        return cellText(column, row, table, names) || null;
      return plain(value);
    };
    const compare = new Intl.Collator(locale, {
      numeric: true,
      sensitivity: 'base',
    }).compare;
    return (rows) =>
      rows
        .map((row) => [read(row), row])
        .sort(([a], [b]) => {
          if (a === null || b === null) return (a === null) - (b === null);
          const result = numeric ? a - b : compare(a, b);
          return descending ? -result : result;
        })
        .map(([, row]) => row);
  }

  async function listPage({ title, table, view, options }) {
    const current = ++run;
    const filter = h('input', {
      type: 'search',
      name: 'filtre',
      value: options.q ?? '',
      'aria-label': T.filter,
      placeholder: T.filter,
    });
    const body = h('div', {}, notice(T.loading));
    show(title, h('div', { class: 'barre' }, filter), body);
    if (!table.parts) {
      body.replaceChildren(notice(T.empty));
      filter.parentElement.remove();
      return;
    }

    let rows;
    try {
      rows = await load(table);
    } catch {
      if (current === run) body.replaceChildren(failure());
      return;
    }
    const total = rows.length;
    const wanted = view?.columns ?? firstColumns(table, rows);
    const names = await references(wanted);
    if (current !== run) return;

    const hide = (view?.hide ?? []).map((field) => table.at[field]);
    const visible = hide.length
      ? rows.filter((row) => !hide.some((i) => row[i]))
      : rows;
    // A column that is empty on every row only takes room.
    const columns = wanted.filter((column) =>
      visible.some((row) => cell(column, row, table, names) !== ''),
    );
    let order = view?.sort ?? '';
    let page = 0;
    let opened = options.ligne ?? '';
    let shown = [];
    const list = h('div', {});
    const range = h('p', { class: 'etendue', role: 'status' });

    const compute = () => {
      const terms = words(filter.value);
      const found = terms[0].length
        ? visible.filter((row) =>
            matches(rowText(table, row, names, columns), terms),
          )
        : visible;
      shown = order ? sorter(table, columns, names, order)(found) : found;
      page = 0;
      if (opened) {
        const at = shown.findIndex((row) => rowId(table, row) === opened);
        if (at >= 0) page = Math.floor(at / PAGE_SIZE);
      }
      draw();
    };

    const headerCell = (column, i) => {
      const label = say(column);
      const field = `${column.field}.${i}`;
      const amount = ['money', 'number'].includes(column.kind);
      if (!column.field || column.kind === 'doc')
        return h('th', { scope: 'col' }, label);
      const bare = order.replace(/^-/, '');
      const active =
        bare === field ||
        (bare === column.field &&
          columns.findIndex((c) => c.field === bare) === i);
      const descending = active && order.startsWith('-');
      return h(
        'th',
        {
          scope: 'col',
          class: amount ? 'montant' : null,
          'aria-sort': active
            ? descending
              ? 'descending'
              : 'ascending'
            : null,
        },
        h(
          'button',
          {
            type: 'button',
            'data-tri': field,
            onclick: () => {
              order = active && !descending ? `-${field}` : field;
              opened = '';
              compute();
              list.querySelector(`[data-tri="${field}"]`)?.focus();
            },
          },
          label,
        ),
      );
    };

    const draw = () => {
      const start = page * PAGE_SIZE;
      const slice = shown.slice(start, start + PAGE_SIZE);
      if (!slice.length) {
        range.textContent = '';
        const query = filter.value.trim();
        list.replaceChildren(notice(query ? T.emptyFilter(query) : T.empty));
        return;
      }
      range.textContent =
        shown.length > PAGE_SIZE
          ? T.range(start + 1, start + slice.length, shown.length)
          : T.rows(shown.length);
      const lines = slice.flatMap((row) => {
        const id = rowId(table, row);
        const more = h('tr', { class: 'detail', hidden: id !== opened });
        const fill = () => {
          if (!more.firstChild)
            more.append(
              h(
                'td',
                { colspan: columns.length + 1 },
                details(table, row, names),
              ),
            );
        };
        if (id === opened) fill();
        const toggle = h('button', {
          type: 'button',
          class: 'deplier',
          'aria-label': [
            T.show,
            ...columns
              .filter((c) => c.field)
              .slice(0, 2)
              .map((c) => cellText(c, row, table, names)),
          ]
            .filter(Boolean)
            .join(', '),
          'aria-expanded': String(id === opened),
          onclick: () => {
            fill();
            more.hidden = !more.hidden;
            toggle.setAttribute('aria-expanded', String(!more.hidden));
          },
        });
        const line = h(
          'tr',
          { 'data-ligne': id },
          h('td', { class: 'action' }, toggle),
          columns.map((column) =>
            h(
              'td',
              {
                class: cellClass(column),
              },
              cell(column, row, table, names),
            ),
          ),
        );
        return [line, more];
      });
      const go = (step) => () => {
        page += step;
        opened = '';
        draw();
        main.querySelector('h1').focus();
        window.scrollTo(0, 0);
      };
      list.replaceChildren(
        h(
          'div',
          {
            class: 'defile',
            tabindex: '0',
            role: 'region',
            'aria-label': title,
          },
          h(
            'table',
            {},
            h(
              'thead',
              {},
              h(
                'tr',
                {},
                h(
                  'th',
                  { scope: 'col', class: 'action' },
                  h('span', { class: 'cache' }, T.details),
                ),
                columns.map(headerCell),
              ),
            ),
            h('tbody', {}, lines),
          ),
        ),
        shown.length > PAGE_SIZE
          ? h(
              'div',
              { class: 'pages' },
              h(
                'button',
                { type: 'button', disabled: page === 0, onclick: go(-1) },
                T.previous,
              ),
              h(
                'button',
                {
                  type: 'button',
                  disabled: start + PAGE_SIZE >= shown.length,
                  onclick: go(1),
                },
                T.next,
              ),
            )
          : '',
      );
      if (opened)
        list
          .querySelector(`[data-ligne="${CSS.escape(opened)}"]`)
          ?.scrollIntoView({ block: 'center' });
    };

    let timer;
    filter.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        opened = '';
        compute();
      }, 150);
    });
    const hiddenRows =
      visible.length < rows.length ? rows.length - visible.length : 0;
    body.replaceChildren(
      ...[
        total === table.rows ? null : notice(T.mismatch(total, table.rows)),
        range,
        list,
        h('p', { class: 'discret' }, [
          hiddenRows ? `${T.hidden(hiddenRows)} ` : null,
          table.omitted ? `${T.omitted(table.omitted)} ` : null,
          link(table.path, T.json),
        ]),
      ].filter(Boolean),
    );
    compute();
  }

  function documentsPage(options) {
    ++run;
    const filter = h('input', {
      type: 'search',
      name: 'filtre',
      value: options.q ?? '',
      'aria-label': T.filter,
      placeholder: T.filter,
    });
    const body = h('div', {});
    show(
      say(views.get('documents')),
      h('div', { class: 'barre' }, filter),
      body,
    );
    if (!archive.documents.length) {
      filter.parentElement.remove();
      body.append(notice(T.empty));
      return;
    }
    const draw = () => {
      const terms = words(filter.value);
      const groups = new Map();
      let total = 0;
      for (const item of archive.documents) {
        if (!matches(documentText(item), terms)) continue;
        total++;
        if (!groups.has(item.category)) groups.set(item.category, []);
        groups.get(item.category).push(item);
      }
      const byName = new Intl.Collator(locale, { numeric: true }).compare;
      body.replaceChildren(
        total
          ? h('p', { class: 'etendue', role: 'status' }, T.rows(total))
          : notice(T.emptyFilter(filter.value.trim())),
        ...[...groups]
          .sort(([a], [b]) => byName(a, b))
          .map(([category, items]) =>
            h(
              'section',
              {},
              h('h2', {}, category),
              h(
                'ul',
                { class: 'liens' },
                items
                  .sort((a, b) => byName(a.title, b.title))
                  .map((item) => h('li', {}, documentLink(item))),
              ),
            ),
          ),
      );
    };
    filter.addEventListener('input', draw);
    draw();
  }

  const documentText = (item) =>
    fold(
      `${item.title}\n${item.category}\n${item.date}\n${item.path.split('/').pop()}`,
    );

  function documentLink(item) {
    return [
      item.path ? link(item.path, item.title) : h('span', {}, item.title),
      h(
        'span',
        { class: 'discret' },
        [item.date, item.deleted ? T.deleted : '', item.path ? '' : T.noFile]
          .filter(Boolean)
          .join(', '),
      ),
    ];
  }

  /* ---------- Search ---------- */

  async function searchPage(query) {
    const current = ++run;
    const terms = words(query);
    const status = h('p', { class: 'etendue', role: 'status' });
    const results = h('div', {});
    show(T.search, status, results);
    if (terms[0].join('').length < 2) {
      status.textContent = T.typeMore;
      return;
    }
    let total = 0;
    let unread = 0;

    const group = (title, hits, all, target) => {
      total += all;
      results.append(
        h(
          'section',
          {},
          h(
            'h2',
            {},
            title,
            ' ',
            h('span', { class: 'discret' }, T.results(all)),
          ),
          h('ul', { class: 'liens' }, hits),
          all > hits.length
            ? h('p', {}, h('a', { href: target }, T.seeAll(all)))
            : null,
        ),
      );
    };

    const found = archive.documents.filter((item) =>
      matches(documentText(item), terms),
    );
    if (found.length)
      group(
        say(views.get('documents')),
        found.slice(0, SAMPLE).map((item) => h('li', {}, documentLink(item))),
        found.length,
        route('vue', 'documents', { q: query }),
      );

    const chosen = [...views.values()].filter(
      (view) => view.table && tables.get(view.table)?.parts,
    );
    const seen = new Set(['documents', ...chosen.map((view) => view.table)]);
    const plan = [
      ...chosen.map((view) => ({ view, table: tables.get(view.table) })),
      ...archive.tables
        .filter((table) => table.parts && !seen.has(table.name))
        .map((table) => ({ table })),
    ];
    for (const [done, { view, table }] of plan.entries()) {
      status.textContent = T.searching(done, plan.length);
      let rows;
      let names;
      try {
        rows = await load(table);
        names = await references(view?.columns ?? []);
      } catch {
        unread++;
        continue;
      }
      if (current !== run) return;
      const hide = (view?.hide ?? []).map((field) => table.at[field]);
      const hits = rows.filter(
        (row) =>
          !hide.some((i) => row[i]) &&
          matches(rowText(table, row, names, view?.columns), terms),
      );
      if (!hits.length) continue;
      const target = (id) =>
        view
          ? route('vue', view.id, { q: query, ligne: id })
          : route('table', table.name, { q: query, ligne: id });
      group(
        view ? say(view) : table.title,
        hits
          .slice(0, SAMPLE)
          .map((row) =>
            h(
              'li',
              {},
              h(
                'a',
                { href: target(rowId(table, row)) },
                summary(view, table, row, names, terms),
              ),
            ),
          ),
        hits.length,
        target(),
      );
    }
    status.textContent = total ? T.results(total) : '';
    if (!total) results.append(notice(T.nothing(query), T.nothingHint));
    if (unread) results.prepend(notice(T.unread(unread), T.unreadableHint));
  }

  /** A row in one line: its main columns, or the field that matched. */
  function summary(view, table, row, names, terms) {
    if (view) {
      const parts = view.columns
        .filter((column) => column.field && column.kind !== 'doc')
        .map((column) => cellText(column, row, table, names))
        .filter(Boolean);
      if (parts.length) return shorten(parts.join(' · '));
    }
    const field = table.fields.findIndex(
      (f, i) =>
        row[i] !== null &&
        f.name !== 'search_vector' &&
        terms.flat().some((term) => fold(plain(row[i])).includes(term)),
    );
    if (field < 0) return rowId(table, row);
    const text = plain(row[field]).replace(/\s+/g, ' ');
    const at = Math.max(0, fold(text).indexOf(terms[0][0]) - 40);
    return shorten(
      `${table.fields[field].title} : ${at ? '…' : ''}${text.slice(at)}`,
    );
  }

  const shorten = (text) =>
    text.length > 180 ? `${text.slice(0, 179)}…` : text;

  /* ---------- Other pages ---------- */

  function homePage() {
    ++run;
    show(
      T.home,
      h('p', { class: 'intro' }, T.intro),
      ...GROUPS.map((group) =>
        h(
          'section',
          {},
          h('h2', {}, say(group)),
          h(
            'ul',
            { class: 'comptes' },
            group.views.map((view) => {
              const rows = view.documents
                ? archive.documents.length
                : tables.get(view.table)?.rows;
              return h(
                'li',
                {},
                h('a', { href: route('vue', view.id) }, say(view)),
                h(
                  'span',
                  { class: 'discret' },
                  rows === undefined ? T.notIncluded : count(rows),
                ),
              );
            }),
          ),
        ),
      ),
      h(
        'section',
        {},
        h('h2', {}, T.formats),
        h('p', {}, T.formatsText),
        h(
          'ul',
          { class: 'liens' },
          h('li', {}, link('LISEZ-MOI.txt', T.readme)),
          h('li', {}, link('a-detruire.csv', T.deadlines)),
        ),
      ),
    );
  }

  function tablesPage() {
    ++run;
    show(
      T.allTables,
      ...archive.families.map((family) => {
        const all = archive.tables.filter(
          (table) => table.family === family.id,
        );
        const filled = all.filter((table) => table.rows);
        if (!all.length) return null;
        return h(
          'section',
          {},
          h('h2', {}, family.title),
          filled.length
            ? h(
                'ul',
                { class: 'comptes' },
                filled.map((table) =>
                  h(
                    'li',
                    {},
                    h('a', { href: route('table', table.name) }, table.title),
                    h('span', { class: 'discret' }, count(table.rows)),
                  ),
                ),
              )
            : null,
          h(
            'p',
            { class: 'discret' },
            all.length > filled.length
              ? `${T.emptyTables(all.length - filled.length)}. `
              : null,
            link(family.workbook, T.workbook),
          ),
        );
      }),
    );
  }

  function excludedPage() {
    ++run;
    const section = (title, items) =>
      items.length
        ? h(
            'section',
            {},
            h('h2', {}, title),
            h(
              'dl',
              {},
              items.flatMap((item) => [
                h('dt', {}, item.title),
                h('dd', {}, item.reason),
              ]),
            ),
          )
        : null;
    show(
      T.notIncluded,
      h('p', { class: 'intro' }, T.excludedIntro),
      archive.mail ? null : h('p', {}, T.mailOff),
      archive.media ? null : h('p', {}, T.mediaOff),
      section(
        T.byChoice,
        archive.excluded.filter((item) => item.option),
      ),
      section(
        T.byDesign,
        archive.excluded.filter((item) => !item.option),
      ),
    );
  }

  function navigate() {
    const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
    const [kind, raw] = path.split('/');
    let id = '';
    try {
      id = decodeURIComponent(raw ?? '');
    } catch {
      // A hand-edited address: fall through to the overview.
    }
    const options = Object.fromEntries(new URLSearchParams(query));
    for (const item of menu.querySelectorAll('a')) {
      const here = item.getAttribute('href') === `#/${path}`;
      if (here) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    if (kind !== 'recherche') {
      clearTimeout(searchTimer);
      searchBox.value = '';
    } else if (document.activeElement !== searchBox)
      searchBox.value = options.q ?? '';
    menu.closest('details').open = wide.matches;

    const view = views.get(id);
    if (kind === 'recherche') return void searchPage(options.q ?? '');
    window.scrollTo(0, 0);
    if (kind === 'vue' && view?.documents) documentsPage(options);
    else if (kind === 'vue' && view) {
      const table = tables.get(view.table);
      if (table) void listPage({ title: say(view), table, view, options });
      else {
        ++run;
        show(say(view), notice(view.mail ? T.mailOff : T.notIncluded));
      }
    } else if (kind === 'table' && tables.has(id))
      void listPage({
        title: tables.get(id).title,
        table: tables.get(id),
        options,
      });
    else if (kind === 'tables') tablesPage();
    else if (kind === 'non-inclus') excludedPage();
    else homePage();
    if (document.activeElement !== searchBox)
      main.querySelector('h1').focus({ preventScroll: true });
  }

  function start() {
    language = archive.locale === 'en' ? 1 : 0;
    T = TEXT[archive.locale] ?? TEXT.fr;
    locale = language ? 'en-CA' : 'fr-CA';
    numbers = new Intl.NumberFormat(locale);
    money = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'CAD',
      currencyDisplay: 'narrowSymbol',
    });
    moments = new Intl.DateTimeFormat(locale, {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: 'America/Toronto',
    });
    for (const table of archive.tables) {
      table.at = Object.fromEntries(
        table.fields.map((field, i) => [field.name, i]),
      );
      tables.set(table.name, table);
    }
    for (const person of archive.people) people.set(person.user_id, person);
    for (const item of archive.documents) documents.set(item.id, item);
    for (const group of GROUPS)
      for (const view of group.views) views.set(view.id, view);

    searchBox = h('input', {
      type: 'search',
      id: 'recherche',
      placeholder: T.searchHint,
      autocomplete: 'off',
      spellcheck: 'false',
    });
    const search = () => {
      clearTimeout(searchTimer);
      const query = searchBox.value.trim();
      const target = query ? route('recherche', '', { q: query }) : '#/';
      if (location.hash === target) return;
      // Typing refines one history entry; Back returns to the page before it.
      if (location.hash.startsWith('#/recherche')) {
        history.replaceState(null, '', target);
        navigate();
      } else location.hash = target;
    };
    searchBox.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(search, 300);
    });
    menu = h(
      'nav',
      { 'aria-label': T.sections },
      h('ul', {}, h('li', {}, h('a', { href: '#/' }, T.home))),
      GROUPS.map((group) => [
        h('h2', {}, say(group)),
        h(
          'ul',
          {},
          group.views.map((view) =>
            h('li', {}, h('a', { href: route('vue', view.id) }, say(view))),
          ),
        ),
      ]),
      h('h2', {}, 'Archive'),
      h(
        'ul',
        {},
        h('li', {}, h('a', { href: '#/tables' }, T.allTables)),
        h('li', {}, h('a', { href: '#/non-inclus' }, T.notIncluded)),
      ),
    );
    main = h('main', {});
    const app = h(
      'div',
      { class: 'lecteur' },
      h(
        'header',
        {},
        h(
          'div',
          {},
          h('p', { class: 'nom' }, archive.name),
          h(
            'p',
            { class: 'discret' },
            `${T.produced} ${producedAt()}. ${T.readOnly}.`,
          ),
        ),
        h(
          'form',
          {
            role: 'search',
            onsubmit: (event) => {
              event.preventDefault();
              search();
            },
          },
          h('label', { for: 'recherche' }, T.search),
          searchBox,
        ),
      ),
      h(
        'div',
        { class: 'corps' },
        h('details', { open: true }, h('summary', {}, T.sections), menu),
        main,
      ),
    );
    document.body.replaceChildren(app);
    wide.addEventListener('change', () => {
      menu.closest('details').open = wide.matches;
    });
    window.addEventListener('hashchange', navigate);
    navigate();
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      await script('consultation/index.js');
      if (!archive) throw new Error('index');
      start();
    } catch {
      // The plain list of index.html is complete: show it instead.
      html.classList.remove('lecteur-pret');
    }
  });
})();
