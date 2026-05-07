# Todo

A small, single-user todo app for managing work tasks. Runs entirely in the browser — no backend, no database. Tasks are stored in `localStorage`.

## Features

- Priority (urgent / high / medium / low)
- Source field with creatable autocomplete (Slack, Email, Jira, 1:1 meeting, … plus anything you type — your past entries are remembered)
- Deadline + overdue highlighting
- Requester
- Active / Archive views, search, filters, sorting

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173.

That's it. No env vars, no database setup.

## Notes

- Data lives in `localStorage` under the key `todoapp.tasks.v1`. It's tied to the browser + profile you use it from.
- Clearing site data, switching browsers, or using a different machine = empty list.
- The default sources list is in `src/types.ts` (`DEFAULT_SOURCES`).

## Project layout

```
src/
  App.tsx                  list, filters, dialogs
  components/
    TaskForm.tsx
    TaskItem.tsx
    SourceCombobox.tsx     creatable autocomplete
    PriorityBadge.tsx
    ui/                    shadcn primitives
  lib/
    store.ts               localStorage-backed task store
    utils.ts
  types.ts                 shared types + DEFAULT_SOURCES
```
