# CondoAide archive viewer

The page that opens when you double-click `index.html` in a [CondoAide](https://condoaide.ca) archive.
It lets a condominium syndicate read and search its own data without CondoAide: no account, no installation, no server, no Internet.

*En français : cette page permet à un syndicat de copropriété de consulter son archive et d'y chercher, hors ligne et sans CondoAide.*

## What it does

- Shows the main records as lists, then every other non-empty table.
- Searches all of them at once, ignoring accents and capital letters. It does not search inside PDF files.
- Opens the documents and emails stored in the archive.
- Never changes the archive and makes no network request.

You do not need this repository to read an archive: every archive already contains its own copy of these two files.
They are published so that anyone can check what the page does, or adapt it.

## How it works

Two plain files, no dependency, no build: `lecteur.js` and `lecteur.css`.

A page opened from disk cannot `fetch` a local file, so an archive also holds its data as small scripts in `consultation/`:

| File | Calls |
| --- | --- |
| `index.js` | `condoaideArchive(index)`: tables, fields, people, documents, files, exclusions |
| `<table>.<n>.js` | `condoaideDonnees(table, part, rows, signature)`: rows as arrays, in field order |

The page writes archive content as text, never as HTML, and links only to file types that a browser does not run.
In an archive, `index.html` adds a Content-Security-Policy that blocks network requests.

The same data is in the archive as JSON (`tables/`, described by `datapackage.json`) and as Excel workbooks (`lisible/`).

## Security

Report a vulnerability to contact@condoaide.ca, not in a public issue.
Never attach a real archive to an issue: it contains personal information.

## Licence

Apache License 2.0, copyright 2026 Solutions Nicvi inc.
The licence does not grant rights to the CondoAide name or logo.
