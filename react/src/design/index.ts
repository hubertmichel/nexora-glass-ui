// Public source entry point for consumers in the monorepo. Not yet an npm package.
export { GlassCard, GlassButton, StatCard, Avatar, PageHeading, type GlassCardProps, type GlassButtonProps, type GlassCardVariant, type GlassButtonVariant, type GlassButtonSize } from '../components/Glass';
export { Sidebar, type SidebarProps } from '../components/Sidebar';
export { Icon, type IconName } from '../components/Icon';
export { useTheme } from '../useTheme';
export { useReducedMotion } from '../motion/useReducedMotion';
export { motionPresets, type MotionPreset } from './motion';
export type { Page, ProjectFilter, Theme } from '../model';
