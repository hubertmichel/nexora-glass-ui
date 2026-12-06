import type { Preview } from '@storybook/react-vite';
import '../src/styles.css';
const preview: Preview = {
  tags: ['autodocs'],
  globalTypes: { theme: {description:'Nexora appearance',toolbar:{icon:'paintbrush',items:[{value:'light',title:'Light Glass'},{value:'night',title:'Night Glass'}],dynamicTitle:true}} },
  initialGlobals: {theme:'light'},
  parameters: {layout:'fullscreen',controls:{expanded:true},a11y:{test:'todo'}},
  decorators: [(Story,context)=><div className={'nexora-story '+(context.globals.theme==='night'?'night':'light')} style={{background:'var(--bg)',color:'var(--ink)',padding:24,minHeight:'100vh'}}><Story/></div>]
};
export default preview;
