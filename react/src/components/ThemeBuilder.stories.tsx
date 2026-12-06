import type { Meta, StoryObj } from '@storybook/react-vite';
import { ThemeBuilder } from './ThemeBuilder';
const meta={title:'Design/ThemeBuilder',component:ThemeBuilder} satisfies Meta<typeof ThemeBuilder>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Editor:Story={};
