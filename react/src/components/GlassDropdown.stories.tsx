import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassDropdown } from './Controls';
const meta={title:'Components/GlassDropdown',component:GlassDropdown,args:{label:'Material',defaultValue:'default',options:[{label:'Default',value:'default'},{label:'Subtle',value:'subtle'},{label:'Elevated',value:'elevated'}]}} satisfies Meta<typeof GlassDropdown>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Default:Story={};
export const Disabled:Story={args:{disabled:true}};
