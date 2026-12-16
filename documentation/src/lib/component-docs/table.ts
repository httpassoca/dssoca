import { type ComponentDoc, SIZE_PROP } from './types'

export const table: ComponentDoc = {
  name: 'Table',
  slug: 'table',
  htmlExample: {
    props: {
      caption: 'Services',
      columns: [
        { key: 'name', label: 'Name' },
        { key: 'cpu', label: 'CPU %', numeric: true, sortable: true },
      ],
      rows: [
        { name: 'api', cpu: 12 },
        { name: 'db', cpu: 40 },
      ],
    },
    behaviour: 'css',
    note: 'Static table; sorting needs your own JS.',
  },
  tagline: 'Generic data table with sortable, numeric-aware columns.',
  description:
    'A semantic data table built on real `<table>`/`<thead>`/`<tbody>` markup. Columns are declared once (`label`, `align`, `numeric`, `sortable`, plus an optional `format` or custom `cell` snippet); numeric columns end-align and use the mono font. Sortable headers are real `<button>`s that toggle `asc`/`desc` and re-sort rows (numeric-aware), driving the `aria-sort` on each `<th>`. Bind `sort` to control or observe ordering, and supply an `empty` snippet for the no-data state.',
  storyId: 'components-table--default',
  usage: `<script>
  import { Table } from 'dssoca';

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'commits', label: 'Commits', numeric: true, sortable: true },
  ];
  const rows = [
    { name: 'Ada', commits: 142 },
    { name: 'Grace', commits: 213 },
  ];

  let sort = $state({ key: 'commits', dir: 'desc' });
</script>

<Table {columns} {rows} bind:sort caption="Contributors" />`,
  props: [
    {
      name: 'columns',
      type: 'TableColumn[]',
      desc: 'Required. Column definitions: key, label, align (`start` | `end` | `center`; legacy `left`/`right` map to `start`/`end`), sortable, numeric, format, cell.',
    },
    { name: 'rows', type: 'any[]', desc: 'Required. Row data, each keyed by column `key`.' },
    {
      name: 'sort',
      type: '{ key: string; dir: "asc" | "desc" }',
      desc: 'Bindable active sort. Clicking a sortable header toggles asc/desc and re-sorts rows.',
    },
    {
      name: 'onsort',
      type: '(s: TableSort) => void',
      desc: 'Notified when the sort changes (in addition to updating the bound `sort`).',
    },
    {
      name: 'caption',
      type: 'string',
      desc: 'Optional <caption> rendered subtly above the grid.',
    },
    {
      name: 'empty',
      type: 'Snippet',
      desc: 'Content shown when `rows` is empty (replaces the default "No data" row).',
    },
    {
      name: 'getRowKey',
      type: '(row: any, i: number) => string | number',
      desc: 'Stable key per row for keyed iteration. Defaults to the row index.',
    },
    SIZE_PROP,
  ],
  notes:
    'Sortable header cells render a `<button>` inside the `<th>`, and the `<th>` carries `aria-sort` (ascending | descending | none). Alignment is logical: cells render `data-align="start" | "end" | "center"` and use `text-align: start`/`end`, so tables mirror under `dir="rtl"`; the legacy `align: \'left\' | \'right\'` values (and `data-align="left" | "right"` in plain-HTML markup) still work and map to start/end. Numeric columns default to `end` and use --ss-font-mono. Sort buttons keep the base focus ring (2px solid --ss-primary outline), and their hit area extends over the header cell padding so it clears 24×24; rows highlight on hover via --ss-hover and the header has an --ss-line-strong bottom border. Zero border-radius throughout.',
}
