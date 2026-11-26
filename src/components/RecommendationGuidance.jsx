import React from 'react';
import {Route,ArrowRight} from 'lucide-react';

export default function RecommendationGuidance({guidance,onAction}){
 if(!guidance)return null;
 return <section className="results-guidance" aria-labelledby="guidance-heading">
  <div className="guidance-heading"><span className="guidance-icon"><Route size={22}/></span><div><span className="eyebrow">YOUR SUGGESTED NEXT STEP</span><h2 id="guidance-heading">{guidance.title}</h2><p>{guidance.intro}</p></div></div>
  {guidance.steps.length>0&&<ol className="guidance-steps">{guidance.steps.map((step,i)=><li key={step.title}><span className="guidance-number">{i+1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol>}
  <div className="guidance-actions">{guidance.actions.map((action,i)=><button key={`${action.type}-${action.label}`} className={i===0?'primary-button':'secondary-button'} onClick={()=>onAction(action)}>{action.label}{i===0&&<ArrowRight size={15}/>}</button>)}</div>
  {guidance.note&&<p className="guidance-note">{guidance.note}</p>}
 </section>;
}
