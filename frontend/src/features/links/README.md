# Dashboard code guide

Start with `components/dashboard.tsx`. It arranges the page and connects the
sections through props. It keeps only page-level UI state: the selected link
for editing or analytics, and whether a link is being created.

## Components

| File | Responsibility |
| --- | --- |
| `dashboard-heading.tsx` | Page introduction and New link button |
| `create-link-form.tsx` | URL validation, creation, and the newly created link |
| `dashboard-stats.tsx` | Summary cards calculated from loaded links |
| `links-table.tsx` | Search, sorting, loading/empty states, and pagination controls |
| `link-row.tsx` | A single link and its copy, edit, analytics, and open actions |
| `dashboard-insights.tsx` | Destination breakdown and the sharing tip |
| `edit-link-dialog.tsx` | Edit a link's destination |
| `analytics-dialog.tsx` | Display a link's click records |

Shared navigation lives in `src/components/layout/`. The reusable confirmation
modal lives in `src/components/confirmation-modal.tsx`.

## Hooks and data

- `hooks/use-dashboard.ts`: loads the user and links, handles pagination, and updates the list after creation/editing.
- `hooks/use-copy-link.ts`: copies a short link and resets its temporary copied state.
- `hooks/use-link-analytics.ts`: loads and paginates a link's click records.
- `src/features/auth/hooks/use-logout.ts`: owns logout confirmation, progress, errors, and logout requests.
- `src/features/auth/hooks/use-auth-error.ts`: handles expired sessions consistently.
- `links.api.ts`: makes HTTP requests.
- `links.schema.ts`: defines Zod validation.
- `links.types.ts`: defines API data types.
- `links.utils.ts`: formats dates/numbers and builds display URLs.

## Example: creating a link

`CreateLinkForm` validates the input and calls `createLink()` from `links.api.ts`.
On success, its `onCreated` prop calls `useDashboard.addLink()`. The updated links
are passed to the table, summary cards, and insights panel. No full page reload is needed.

Zustand holds shared authentication/user state. Forms, search, and dialog selection
stay local to the components that use them.
