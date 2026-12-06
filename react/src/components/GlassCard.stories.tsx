import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassCard } from './Glass';
const meta={title:'Components/GlassCard',component:GlassCard,args:{children:<><h2>Project summary</h2><p>Surface with reusable glass material.</p></>},argTypes:{variant:{control:'select',options:['default','subtle','elevated']}}} satisfies Meta<typeof GlassCard>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Default:Story={};
export const Subtle:Story={args:{variant:'subtle'}};
export const Elevated:Story={args:{variant:'elevated'}};
