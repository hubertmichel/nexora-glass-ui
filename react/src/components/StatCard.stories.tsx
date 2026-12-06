import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatCard } from './Glass';
const meta={title:'Components/StatCard',component:StatCard,args:{label:'Total projects',value:'24',trend:'↗ 20% this month'}} satisfies Meta<typeof StatCard>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Default:Story={};
export const Completion:Story={args:{label:'Completion',value:'87%',trend:'↗ 6% this month'}};
