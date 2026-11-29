# Common Composition Patterns

Idiomatic compositions using `<cr-*>` components and `--cr-*` tokens. Always check `node_modules/@carlosreyesdev/ui/custom-elements.json` for additional props, slots, and events.

## 1. Settings Form Inside a Card

```html
<cr-card variant="outlined" padding="lg">
  <div slot="header">
    <cr-heading level="2" size="lg">Workspace Profile</cr-heading>
    <cr-text size="sm" tone="muted">Manage public metadata and notifications.</cr-text>
  </div>

  <form class="stack">
    <cr-input
      label="Workspace name"
      name="workspace"
      placeholder="carlosreyesdev"
      required
    ></cr-input>

    <cr-textarea
      label="Description"
      hint="Shown on team invites."
      rows="3"
    ></cr-textarea>

    <cr-radio-group label="Visibility" value="private">
      <cr-radio value="private">Private</cr-radio>
      <cr-radio value="public">Public</cr-radio>
    </cr-radio-group>

    <cr-switch checked>Send deployment digests</cr-switch>
  </form>

  <div slot="footer" class="actions">
    <cr-button variant="ghost">Cancel</cr-button>
    <cr-button variant="primary">Save changes</cr-button>
  </div>
</cr-card>
```

```css
.stack {
  display: flex;
  flex-direction: column;
  gap: var(--cr-space-4);
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--cr-space-2);
}
```

## 2. Tabs with Linked Panels

Always place `slot="tab"` on every `<cr-tab>` and match `panel="..."` to `<cr-tab-panel name="...">`:

```html
<cr-tabs active="overview">
  <cr-tab slot="tab" panel="overview">Overview</cr-tab>
  <cr-tab slot="tab" panel="logs">Logs</cr-tab>
  <cr-tab slot="tab" panel="settings">Settings</cr-tab>

  <cr-tab-panel name="overview">
    <cr-text>Overview content.</cr-text>
  </cr-tab-panel>
  <cr-tab-panel name="logs">
    <cr-code-block language="bash" code="pnpm build && pnpm test"></cr-code-block>
  </cr-tab-panel>
  <cr-tab-panel name="settings">
    <cr-text tone="secondary">Configuration options.</cr-text>
  </cr-tab-panel>
</cr-tabs>
```

Listen to `cr-tab-change` (`event.detail.panel`) on `<cr-tabs>` to sync URL state or lazy-load tab data.

## 3. KPI Grid + Sortable Data Table with Custom Empty State

```html
<section class="metrics-grid">
  <cr-stat label="Requests (24h)" value="142,890" delta="+12.4%" trend="up"></cr-stat>
  <cr-stat label="P95 Latency" value="48ms" delta="-6.1%" trend="up"></cr-stat>
  <cr-stat label="Error Rate" value="0.12%" delta="+0.04%" trend="down"></cr-stat>
</section>

<cr-table id="deployments-table" striped hoverable>
  <cr-empty-state
    slot="empty"
    compact
    heading="No deployments yet"
    description="Push a commit or trigger a manual release to populate this table."
  >
    <cr-button slot="actions" variant="primary" size="sm">Trigger release</cr-button>
  </cr-empty-state>
</cr-table>
```

```ts
import '@carlosreyesdev/ui/stat';
import '@carlosreyesdev/ui/table';
import '@carlosreyesdev/ui/empty-state';
import '@carlosreyesdev/ui/button';

const table = document.querySelector('cr-table')!;
table.columns = [
  { key: 'version', label: 'Release', sortable: true },
  { key: 'env', label: 'Environment' },
  { key: 'duration', label: 'Duration', align: 'right', sortable: true },
];
table.rows = [
  { version: 'v1.4.2', env: 'production', duration: '34s' },
  { version: 'v1.4.1', env: 'staging', duration: '29s' },
];
```

## 4. Modal Dialog & Slide-Over Drawer

Both `<cr-dialog>` and `<cr-drawer>` use `heading`, `open` (plus `.show()` / `.hide()`), `slot="footer"`, and emit `cr-open` / `cr-close`:

```html
<cr-dialog id="delete-dialog" heading="Delete API key">
  <cr-text tone="secondary">
    Revoking this key immediately disconnects active clients. This action cannot be undone.
  </cr-text>
  <div slot="footer" class="actions">
    <cr-button variant="ghost" id="cancel-delete">Cancel</cr-button>
    <cr-button variant="danger" id="confirm-delete">Revoke key</cr-button>
  </div>
</cr-dialog>
```

Keep controlled state in sync by listening to `cr-close` (fired on Escape, backdrop click, close button, or `.hide()`).

## 5. Dropdown Menu & Floating Popover

Use `<cr-dropdown>` for action menus (`cr-select` emits `{ value }`), and `<cr-popover>` for rich interactive panels (filters, mini-profiles):

```html
<cr-dropdown align="end">
  <cr-button slot="trigger" variant="outline" size="sm">Actions</cr-button>
  <cr-menu-item value="duplicate">Duplicate</cr-menu-item>
  <cr-menu-item value="archive">Archive</cr-menu-item>
  <cr-menu-item value="delete" variant="danger">Delete</cr-menu-item>
</cr-dropdown>
```

```html
<cr-popover placement="bottom" align="start" label="Filter options">
  <cr-button slot="trigger" variant="outline" size="sm">Filters</cr-button>
  <div class="stack">
    <cr-checkbox checked>Active only</cr-checkbox>
    <cr-checkbox>Include archived</cr-checkbox>
  </div>
</cr-popover>
```

## 6. Global Command Palette (`⌘K`) + Toast Feedback

```html
<cr-command id="cmd-palette"></cr-command>
<cr-toast id="status-toast" variant="success" duration="3500">
  Theme updated.
</cr-toast>
```

```ts
import '@carlosreyesdev/ui/command';
import '@carlosreyesdev/ui/toast';

const palette = document.getElementById('cmd-palette') as HTMLElement & {
  items: Array<{ id: string; label: string; group?: string; shortcut?: string }>;
};
const toast = document.getElementById('status-toast') as HTMLElement & {
  show: () => void;
};

palette.items = [
  { id: 'toggle-theme', label: 'Toggle dark / light theme', group: 'Appearance', shortcut: 'T' },
  { id: 'copy-url', label: 'Copy current URL', group: 'Actions' },
];

palette.addEventListener('cr-select', (event: Event) => {
  const { item } = (event as CustomEvent<{ item: { id: string } }>).detail;
  if (item.id === 'toggle-theme') {
    const html = document.documentElement;
    html.dataset.theme = html.dataset.theme === 'light' ? 'dark' : 'light';
    toast.show();
  }
});
```
