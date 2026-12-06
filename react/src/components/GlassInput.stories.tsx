import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassInput } from './Controls';
const meta={title:'Components/GlassInput',component:GlassInput,args:{label:'Workspace name',placeholder:'Nexora',hint:'Enter a descriptive name.'}} satisfies Meta<typeof GlassInput>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Default:Story={};
export const Error:Story={args:{error:'A workspace name is required.'}};
export const Disabled:Story={args:{disabled:true,value:'Nexora'}};
