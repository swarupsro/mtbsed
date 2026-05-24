# mtbsed

Mutual Trust Bank Security Engineering Department web application for VAPT checklist intake, consolidation, readiness scoring, and pentest map generation.

## Stack

- Next.js App Router with TypeScript
- Tailwind CSS
- Node.js route handlers for upload, parsing, storage, and export
- SheetJS/xlsx for Excel import and Excel report export
- Recharts for dashboard charts
- jsPDF for pentest map PDF export
- Local JSON storage in `data/applications.json`

## Getting Started

Install Node.js 20.11 or newer, then run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For production:

```bash
npm run build
npm run start
```

## Excel Checklist Format

The importer reads these sheets when present:

- `General Information`
- `Web App`
- `Mobile App`

Expected `Web App` columns:

- `#`
- `Items`
- `Environment`
- `Information`
- `Remarks`

Expected `Mobile App` columns:

- `#`
- `Information Required`
- `Environment`
- `Information`
- `Remarks`

The parser is intentionally tolerant of minor column naming differences and extracts application name, description, URL, environments, exposure, server IPs, DB information, OS/platform data, integrations, credentials, and document availability.

## Features

- Single or multiple Excel checklist upload
- Required field validation and missing information reporting
- Consolidated dashboard for applications, environments, exposure, stacks, DBs, integrations, and readiness
- Application inventory with search and filters
- Full parsed checklist drilldown per application
- Pentest map generator with printable UI and PDF export
- Consolidated Excel export
- Missing information Excel export
- Sample parsed data loaded from `data/applications.json`
- Authentication placeholder for future Microsoft Entra ID/AD login integration

## Readiness Score

The readiness score is calculated from:

- Application description
- Application URL
- Server IP
- DB information
- Test users
- Network and data flow diagrams
- Platform or technology stack
- Integration information

Status bands:

- `Ready`: 80-100
- `Partially Ready`: 45-79
- `Not Ready`: 0-44

## Security Notes

- Upload API accepts only `.xls`, `.xlsx`, and `.xlsm` files.
- File size is limited to 15 MB per workbook.
- Uploaded workbook content is parsed as data only.
- Excel values are sanitized before display and before export.
- React output escaping is used for displayed checklist values.
- Local JSON storage is for initial deployment and demos only.

## Storage

Local storage lives in:

```text
data/applications.json
```

The storage boundary is isolated in `src/lib/storage.ts` so it can be replaced with PostgreSQL later without rewriting parser or UI logic.

Recommended PostgreSQL path:

- Create tables for `applications`, `checklist_items`, `missing_items`, and `readiness_checks`.
- Replace `getApplications`, `getApplicationById`, `saveApplications`, and `addApplications` in `src/lib/storage.ts`.
- Keep the `ApplicationRecord` contract in `src/types/application.ts` as the API boundary.

## Future Enhancements

- Microsoft Entra ID login and role-based access control
- PostgreSQL persistence with upload history
- Per-application assignment and workflow states
- Attachment storage for diagrams and APK/IPA references
- Pentest calendar and engineer capacity planning
- Custom checklist templates by application type
- Audit logs for uploads, exports, and data changes
