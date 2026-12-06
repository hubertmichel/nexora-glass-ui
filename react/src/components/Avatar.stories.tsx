import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from './Glass';
const meta={title:'Components/Avatar',component:Avatar,args:{initials:'EC'}} satisfies Meta<typeof Avatar>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Default:Story={};
export const Group:Story={render:()=> <div className="flex items-center gap-3"><Avatar initials="EC"/><Avatar initials="SC"/><Avatar initials="LM"/><Avatar initials="DK"/></div>};
