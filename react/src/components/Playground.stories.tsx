import type { Meta, StoryObj } from '@storybook/react-vite';
import { Playground } from './Playground';
const meta={title:'Playground/Interactive Lab',component:Playground} satisfies Meta<typeof Playground>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Workspace:Story={};
