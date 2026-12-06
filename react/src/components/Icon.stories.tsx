import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon, type IconName } from './Icon';
const names:IconName[]=['home','chart','layers','message','settings','panel','right','moon','sun'];
const meta={title:'Components/Icon',component:Icon,args:{name:'home',width:24,height:24},argTypes:{name:{control:'select',options:names}}} satisfies Meta<typeof Icon>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Default:Story={};
export const Gallery:Story={render:()=> <div className="flex flex-wrap gap-4">{names.map(name=><div key={name} className="glass card" style={{textAlign:'center'}}><Icon name={name} width={28} height={28} style={{margin:'auto'}}/><small>{name}</small></div>)}</div>};
