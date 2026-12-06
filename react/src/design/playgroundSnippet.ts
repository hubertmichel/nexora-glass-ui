import type { GlassCardVariant } from '../components/Glass';
/** A pasteable TSX module for the src directory, using the public design entry point. */
export function playgroundSnippet(title:string,variant:GlassCardVariant,blur:number):string {
 return [
  'import type { CSSProperties } from "react";',
  'import { GlassCard, GlassButton } from "./design";',
  'import "./styles.css";',
  '',
  'export default function MyGlassWorkspace() {',
  '  return (',
  '    <GlassCard variant="'+variant+'" style={{ "--glass-blur": "'+blur+'px" } as CSSProperties}>',
  '      <h2>{'+JSON.stringify(title||'Untitled')+'}</h2>',
  '      <GlassButton variant="primary">Action</GlassButton>',
  '    </GlassCard>',
  '  );',
  '}'
 ].join('\n');
}
