// Source entry point for the monorepo. Distributable entry points are in src/library.
export { GlassCard, GlassButton, StatCard, Avatar, PageHeading, type GlassCardProps, type GlassButtonProps, type GlassCardVariant, type GlassButtonVariant, type GlassButtonSize } from '../components/Glass';
export { Sidebar, type SidebarProps } from '../components/Sidebar';
export { Icon, type IconName } from '../components/Icon';
export { useTheme } from '../useTheme';
export { useReducedMotion } from '../motion/useReducedMotion';
export { motionPresets, type MotionPreset } from './motion';
export type { Page, ProjectFilter, Theme } from '../model';
export { GlassInput, GlassDropdown, GlassTabs, type GlassInputProps, type GlassDropdownProps, type GlassTab, type GlassTabsProps } from '../components/Controls';
export { GlassModal, GlassDialog, GlassToast, GlassCommandPalette, type GlassModalProps, type GlassDialogProps, type GlassToastProps, type GlassCommandPaletteProps } from '../components/Overlays';
export { type Toast, type Command, filterCommands, addToast, removeToast } from './interaction';

export { GlassDashboard } from '../components/GlassDashboard';
export { GlassWidget, GlassSplitView, GlassNavigation, GlassChart, type GlassWidgetProps, type GlassSplitViewProps, type GlassChartProps, type NavigationGroup } from '../components/AdvancedLayouts';
export { templates, templateIds, defaultLayout, normalizeLayout, moveWidget, resizeWidget, clampSplit, readLayout, saveLayout, storageKey, type DashboardLayout, type DashboardTemplate, type WidgetLayout, type WidgetSize, type WidgetDefinition } from './dashboard';

export { ThemeBuilder } from '../components/ThemeBuilder';
export { themePresets, themeStorageKey, normalizeTheme, themeVariables, themeContrast, contrastRatio, bestButtonInk, exportThemeCss, exportThemeJson, importThemeJson, readThemeDraft, saveThemeDraft, type ThemeDraft, type ThemePreset } from './themeBuilder';

export { normalizeEffects, readEffects, saveEffects, effectsStorageKey, type EffectsMode } from './effects';
export { useEffectsMode } from '../useEffectsMode';

export { GlassDataTable, GlassBadge, GlassProgress, GlassAccordion, GlassTimeline, GlassEmptyState, type GlassDataColumn, type GlassDataTableProps, type GlassBadgeProps, type GlassTone, type GlassProgressProps, type GlassAccordionItem, type GlassAccordionProps, type GlassTimelineItem, type GlassTimelineProps, type GlassEmptyStateProps } from '../components/AdvancedComponents';

export { GlassSkeleton, GlassAlert, GlassTooltip, type GlassSkeletonProps, type GlassSkeletonVariant, type GlassAlertProps, type GlassTooltipProps, type GlassTooltipPlacement } from '../components/Feedback';
