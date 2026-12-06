import { onCLS, onINP, onLCP, type Metric } from 'web-vitals';
/** Opt-in, local-only diagnostic events. No telemetry endpoint or persistence. */
export function observeVitals(){
 const report=(metric:Metric)=>window.dispatchEvent(new CustomEvent('nexora:vital',{detail:{name:metric.name,value:metric.value,rating:metric.rating,id:metric.id}}));
 onCLS(report,{reportAllChanges:true});
 onLCP(report,{reportAllChanges:true});
 onINP(report,{reportAllChanges:true,durationThreshold:16});
}
