"use client";
import type {HTMLAttributes} from 'react';
import type {Theme} from '../model';
import type {EffectsMode} from '../design/effects';
export interface NexoraScopeProps extends HTMLAttributes<HTMLDivElement>{
 theme?:Theme;
 effects?:EffectsMode;
}
/** Explicit CSS boundary; does not change document.body or browser storage. */
export function NexoraScope({theme='light',effects='full',className='',...props}:NexoraScopeProps){
 return <div {...props} className={'nexora-scope '+theme+' '+className} data-effects={effects}/>;
}
