export {
  type ColorTheme,
  type Size,
  type DesignConfig,
  defaultDesignConfig,
  getDesignConfig,
  designAttributes,
  applyDesignConfig,
  paletteToCss,
  paletteSlotVar,
  resolveComponentSize,
  resolveSpinnerVariant,
} from './config.js'

export {
  dssocaConfig,
  SPINNER_VARIANT_NAMES,
  PALETTE_SLOTS,
  type DssocaConfig,
  type DesignAxis,
  type ComponentName,
  type ComponentsSize,
  type SpinnerVariant,
  type Palette,
  type ThemePalette,
  type PaletteSlot,
} from './dssoca.config.js'

// Categorical palette shared by the chart family + Avatar (stable order/length).
export { CHART_PALETTE } from './palette.js'

// Preset terminal palettes (DS-0142): ready-made 19-slot themes.
export { PRESET_THEMES, presetPalette, type PresetTheme, type PresetName } from './presets.js'

export { default as Icon, type IconSize } from './components/Icon.svelte'
export { registerIcon, type IconName } from './icons.js'
export { default as Badge } from './components/Badge.svelte'
export { default as Button } from './components/Button.svelte'
export { default as Input } from './components/Input.svelte'
export { default as Card } from './components/Card.svelte'
export { default as Sparkline } from './components/Sparkline.svelte'
export { default as ServiceCard } from './components/ServiceCard.svelte'
export { default as MetricTile } from './components/MetricTile.svelte'
export { default as Topbar } from './components/Topbar.svelte'
export { type TopbarTab, type TopbarServices } from './components/Topbar.svelte'
export { default as Sidebar } from './components/Sidebar.svelte'
export { type SideItem, type SideGroup, type SideStatus } from './components/Sidebar.svelte'
export { default as LogStream, type LogLevel, type LogLine } from './components/LogStream.svelte'
export { default as Toaster } from './components/Toaster.svelte'
export { default as EmptyState } from './components/EmptyState.svelte'

// New components ported from the source website (DS-0043). Each line is the
// single, complete public surface for that component, so the per-component
// implementation PRs (DS-0050…0055) need not edit this barrel.
export { default as Menu, type MenuItem } from './components/Menu.svelte'
export type { MenuReason, MenuOpenChangeDetails } from './core/menu.js'
export { default as Accordion, type AccordionItem } from './components/Accordion.svelte'
export { default as Link } from './components/Link.svelte'
export {
  default as SegmentedControl,
  type SegmentOption,
} from './components/SegmentedControl.svelte'
export type { SegmentedReason, SegmentedChangeDetails } from './core/segmented.js'
export { default as BottomNav, type BottomNavItem } from './components/BottomNav.svelte'
export { default as Image, type ImageSource } from './components/Image.svelte'

// Adoption-gap components from the passoca migration (DS-0079).
export { default as Heading } from './components/Heading.svelte'
export { default as Container } from './components/Container.svelte'
export { default as Textarea } from './components/Textarea.svelte'
export { default as Spinner } from './components/Spinner.svelte'
export { SPINNER_VARIANTS, type SpinnerFrames } from './spinner-frames.js'

// geossoca component gaps (DS-0090).
export {
  default as Chart,
  type ChartSeries,
  type ChartPoint,
  CHART_DASH_CYCLE,
} from './components/Chart.svelte'
export { default as Table, type TableColumn, type TableSort } from './components/Table.svelte'
export { default as Select } from './components/Select.svelte'
export type { SelectOption, SelectOptGroup } from './components/Select.svelte'
export { default as Modal } from './components/Modal.svelte'
export type { ModalReason, ModalCloseDetails } from './core/modal.js'
export { default as DateField } from './components/DateField.svelte'
export { default as FileDrop } from './components/FileDrop.svelte'
export type { FileDropReason, FileDropChangeDetails } from './core/file-drop.js'
export { default as NumberField } from './components/NumberField.svelte'
export { default as Tooltip } from './components/Tooltip.svelte'
export { default as Avatar } from './components/Avatar.svelte'
export { default as Pagination } from './components/Pagination.svelte'
export type { PaginationReason, PaginationChangeDetails } from './core/pagination.js'
export { default as Switch } from './components/Switch.svelte'
export type { SwitchReason, SwitchChangeDetails } from './core/switch.js'
export { default as SearchPalette, type SearchPaletteItem } from './components/SearchPalette.svelte'
export type { SearchPaletteReason, SearchPaletteOpenDetails } from './core/search-palette.js'

// geossoca stats-dashboard charts (DS-0102).
export { default as ScatterPlot, type ScatterPoint } from './components/ScatterPlot.svelte'
export { default as BoxPlot, type BoxGroup } from './components/BoxPlot.svelte'
export { default as BumpChart, type BumpSeries } from './components/BumpChart.svelte'
export { default as Heatmap } from './components/Heatmap.svelte'

// TierList (DS-0159): ranked rows + tray with pointer and keyboard sorting.
export { default as TierList } from './components/TierList.svelte'
export {
  DEFAULT_TIERS as TIERLIST_DEFAULT_TIERS,
  type TierListTier,
  type TierListItem,
  type TierListPlacements,
  type TierListChangeDetails,
  type TierListChangeReason,
} from './core/tierlist.js'

// Checkbox (DS-0197): native checkbox with a mixed state.
export { default as Checkbox } from './components/Checkbox.svelte'

// RadioGroup (DS-0197): native radios in a named radiogroup.
export { default as RadioGroup, type RadioOption } from './components/RadioGroup.svelte'

// Tabs (DS-0197): WAI-ARIA tablist + panels.
export { default as Tabs, type TabItem } from './components/Tabs.svelte'
export type { TabsReason, TabsActivation, TabsChangeDetails } from './core/tabs.js'

// Popover (DS-0197): non-modal floating panel anchored to a trigger.
export { default as Popover } from './components/Popover.svelte'
export type { PopoverReason, PopoverOpenChangeDetails, PopoverOpenOn } from './core/popover.js'

// Keyboard-shortcuts feature (DS-0135): registry core + display chip.
export { default as Kbd } from './components/Kbd.svelte'
export { default as ShortcutsHelp } from './components/ShortcutsHelp.svelte'

export {
  shortcuts,
  shortcut,
  formatShortcut,
  ariaKeyshortcuts,
  type ShortcutOptions,
  type ShortcutInfo,
  type ShortcutOverride,
  type ShortcutOverrides,
  type ShortcutScope,
  type ShortcutPlatform,
  type ShortcutFormat,
  type FormatShortcutOptions,
} from './shortcuts.svelte.js'

export {
  toast,
  toasts,
  type Toast,
  type ToastKind,
  type ToastAction,
  type ToastOptions,
  type ToastPatch,
  type PromiseMessages,
} from './toast.svelte.js'
