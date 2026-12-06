export const templateIds=['saas','analytics','cloud','agents'] as const;
export type DashboardTemplate=typeof templateIds[number];
export type WidgetSize=1|2;
export interface WidgetDefinition {id:string;title:string;value:string;trend:string;series:readonly number[];kind:'kpi'|'chart'}
export interface WidgetLayout {id:string;size:WidgetSize}
export interface DashboardLayout {template:DashboardTemplate;widgets:WidgetLayout[];split:number}
const widget=(id:string,title:string,value:string,trend:string,series:number[],kind:WidgetDefinition['kind']='kpi'):WidgetDefinition=>({id,title,value,trend,series,kind});
export const templates:Record<DashboardTemplate,{label:string;description:string;widgets:readonly WidgetDefinition[]}>={
 saas:{label:'SaaS',description:'Subscription and customer health',widgets:[widget('mrr','Monthly recurring revenue','$48,200','+12%', [24,30,29,35,38,42,48]),widget('customers','Active customers','1,248','+8%',[63,67,72,76,80,89,95]),widget('churn','Monthly churn','2.1%','−0.4 pp',[39,35,33,31,29,24,21]),widget('revenue','Revenue trend','$48.2k','7 periods',[24,30,29,35,38,42,48],'chart'),widget('conversion','Trial conversion','18.4%','+2.2 pp',[10,12,11,15,16,17,18])]},
 analytics:{label:'Analytics',description:'Traffic and engagement',widgets:[widget('visits','Visits','84,600','+16%',[40,50,45,58,66,72,84]),widget('conversion','Conversions','3.8%','+0.6 pp',[20,24,25,29,31,34,38]),widget('engagement','Engagement','4m 12s','+14%',[10,14,18,22,25,29,32]),widget('traffic','Traffic trend','84.6k','7 periods',[40,50,45,58,66,72,84],'chart'),widget('bounce','Bounce rate','34%','−3 pp',[44,42,40,38,37,35,34])]},
 cloud:{label:'Cloud Operations',description:'Reliability and resource health',widgets:[widget('availability','Availability','99.98%','SLO 99.9%',[99,100,98,100,99,100,100]),widget('latency','P95 latency','142 ms','−18 ms',[200,180,185,160,151,145,142]),widget('incidents','Open incidents','3','2 investigating',[7,6,6,5,4,4,3]),widget('requests','Request volume','2.4M','7 periods',[13,17,15,21,19,23,24],'chart'),widget('cost','Cloud spend','$12,480','Budget $14k',[9,10,10,11,11,12,12])]},
 agents:{label:'AI Agents',description:'Agent quality, governance and efficiency',widgets:[widget('runs','Agent runs','12,840','+22%',[45,52,61,73,82,94,128]),widget('success','Successful runs','96.2%','+1.4 pp',[90,92,91,93,94,95,96]),widget('approval','Human approvals','84','Review queue',[29,32,41,38,51,70,84]),widget('tokens','Token consumption','8.6M','7 periods',[20,34,32,45,56,74,86],'chart'),widget('cost','Cost per run','$0.18','−$0.03',[24,23,23,21,20,19,18])]}
};
export const storageKey='nexora-dashboard-v1';
export function defaultLayout(template:DashboardTemplate='saas'):DashboardLayout{return {template,widgets:templates[template].widgets.map(w=>({id:w.id,size:w.kind==='chart'?2:1})),split:72};}
export function normalizeLayout(value:unknown):DashboardLayout{
 if(!value||typeof value!=='object')return defaultLayout();
 const data=value as Partial<DashboardLayout>;
 const template=templateIds.includes(data.template as DashboardTemplate)?data.template as DashboardTemplate:'saas';
 const fallback=defaultLayout(template),valid=new Set(fallback.widgets.map(w=>w.id)),seen=new Set<string>();
 const widgets:WidgetLayout[]=[];
 if(Array.isArray(data.widgets))for(const w of data.widgets){if(w&&valid.has(w.id)&&!seen.has(w.id)){seen.add(w.id);widgets.push({id:w.id,size:w.size===2?2:1});}}
 for(const w of fallback.widgets)if(!seen.has(w.id))widgets.push(w);
 return {template,widgets,split:typeof data.split==='number'&&Number.isFinite(data.split)?clampSplit(data.split):fallback.split};
}
export function clampSplit(n:number):number{return Number.isFinite(n)?Math.min(80,Math.max(45,Math.round(n))):72;}
export function moveWidget(layout:DashboardLayout,id:string,to:number):DashboardLayout{
 const from=layout.widgets.findIndex(w=>w.id===id);
 if(from<0||!Number.isFinite(to))return layout;
 const target=Math.min(layout.widgets.length-1,Math.max(0,Math.trunc(to)));
 if(from===target)return layout;
 const widgets=[...layout.widgets],removed=widgets.splice(from,1)[0];if(!removed)return layout;
 widgets.splice(target,0,removed);return {...layout,widgets};
}
export function resizeWidget(layout:DashboardLayout,id:string,size:WidgetSize):DashboardLayout{return {...layout,widgets:layout.widgets.map(w=>w.id===id?{...w,size}:w)};}
export function readLayout(storage:Pick<Storage,'getItem'>):DashboardLayout{try{return normalizeLayout(JSON.parse(storage.getItem(storageKey)??'null'));}catch{return defaultLayout();}}
export function saveLayout(storage:Pick<Storage,'setItem'>,layout:DashboardLayout):boolean{try{storage.setItem(storageKey,JSON.stringify(layout));return true;}catch{return false;}}
