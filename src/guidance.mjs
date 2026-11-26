import {targetLevel,hasRelevantProject} from './recommend.mjs';

const levels={beginner:0,intermediate:1,advanced:2};
const weekWord=n=>`${n} ${n===1?'week':'weeks'}`;
const courseAction=c=>({type:'course',courseId:c.id,label:'See this course'});
const editAction=(step,label)=>({type:'edit',step,label});
const byWorkload=(a,b)=>a.hours-b.hours||a.sequence-b.sequence;
const nextWindow=weeks=>[4,12,24].find(n=>n>=weeks) || 0;

// Guidance is separate from ranking: it explains trade-offs without changing answers.
export function recommendationGuidance(courses,results,a,track={}){
 const trackCourses=courses.filter(c=>c.track===a.track);
 const basics=track.basics || 'the core concepts in this subject';
 const name=track.name || 'this field';
 const weekly=Number(a.weeklyHours),limit=Number(a.maxWeeks);
 const target=targetLevel(a);
 const ambitious=a.goal==='portfolio'||a.goal==='career';
 const differentProject=a.experience==='project'&&!hasRelevantProject(a);
 const base={tone:'support',steps:[],actions:[],note:''};
 if(!trackCourses.length)return {...base,id:'track-unavailable',title:'Let’s find a field with available courses.',intro:'There are no course options in this field right now. You can explore another field without changing your experience or goals.',actions:[editAction(0,'Explore another field')]};
 if(!results.length)return {...base,id:'track-completed',title:'You’ve completed the courses in this field.',intro:'There are no new courses left to recommend from this track. That’s progress, rather than a problem with your answers.',steps:[{title:'Choose your next direction',text:'Explore another field, or ask your mentor about a more advanced learning opportunity beyond this catalog.'},{title:'Check your completed-course list',text:'If a course was selected by mistake, you can correct the list. Keep genuinely completed courses marked complete.'}],actions:[editAction(0,'Explore another field'),editAction(1,'Review completed courses')]};
 const ready=results.filter(c=>!c.needsPreparation);
 const fits=ready.filter(c=>!c.overTime);
 if(!fits.length&&ready.length){
  const c=[...ready].sort(byWorkload)[0];
  const window=nextWindow(c.weeks);
  const extra=c.weeks-limit;
  const suggestedHours=[3,5,8,12].find(h=>h>weekly&&Math.ceil(c.hours/h)<=limit);
  const shortcut=results.some(item=>item.needsPreparation&&!item.overTime);
  const steps=[{title:'A suitable starting course',text:`${c.title} is ${c.level} level and takes about ${c.hours} learning hours. It is the shortest remaining course suited to your current experience.`},{title:'A realistic time plan',text:`At ${weekly} hours per week, allow around ${weekWord(c.weeks)} for this course. That is ${weekWord(extra)} beyond your ${limit}-week preference. You can keep your weekly pace and allow a longer finish date.`}];
  if(suggestedHours)steps.push({title:'If you can comfortably give more time',text:`At ${suggestedHours} hours per week, this course would take around ${weekWord(Math.ceil(c.hours/suggestedHours))}, within your preferred window. Choose this only if it fits around your college work.${shortcut?' Some shorter courses fit your timeline, but need more subject preparation. A shorter advanced course is not a shortcut around foundations.':''}`});
  else steps.push({title:shortcut?'A shorter advanced course is not a shortcut':'A smaller commitment is also an option',text:shortcut?'Some shorter courses fit your timeline, but need more subject preparation. Start at a suitable level rather than choosing an advanced course just because it is shorter.':'If a longer course is not practical right now, explore another field or ask your mentor for a smaller introductory activity. There is no need to overcommit.'});
  const actions=[courseAction(c),{type:'window',value:window,label:window?`Allow up to ${window} weeks`:'Use a flexible finish date'}];
  if(suggestedHours)actions.push({type:'hours',value:suggestedHours,label:`Consider ${suggestedHours} hours/week`});
  actions.push(editAction(3,'Review my time preferences'));
  return {...base,id:shortcut?'time-with-advanced-shortcut':'time-only',title:'Keep your starting level. Give yourself more time.',intro:`Your experience fits a course in ${name}; your preferred finish date is the part that needs adjusting. You do not need to select a higher course level.`,steps,actions,note:'These estimates cover course learning time. Actual time can vary with practice and assignments.'};
 }
 if(!ready.length){
  const c=[...results].sort((a,b)=>levels[a.level]-levels[b.level]||byWorkload(a,b))[0];
  const hasBeginner=trackCourses.some(item=>item.level==='beginner');
  const allBeginnerComplete=hasBeginner&&trackCourses.filter(item=>item.level==='beginner').every(item=>(a.completed||[]).includes(item.id));
  const both=c.overTime;
  const title=both?'Build your foundations, then allow more time.':'Build your foundations before moving ahead.';
  const first=allBeginnerComplete?(target===0?'You’ve marked the beginner courses complete, but your answers suggest you would still benefit from revisiting the basics. Practise those concepts or discuss your confidence with your mentor.':`You have completed the foundation courses. The remaining options are ${c.level} level, so use practical work to strengthen your intermediate skills before moving ahead. Discuss the next step with your mentor.`):!hasBeginner?`This track currently has no beginner course. The remaining options start at ${c.level} level, so a shorter or advanced course would not automatically be a suitable first step.`:'All remaining courses need more subject preparation than your current answers suggest. A course can be short and still require strong foundations.';
  const steps=[{title:allBeginnerComplete?'Revisit what you’ve already learned':'Start with these foundations',text:first},{title:'What to practise first',text:`${target===0?'Work on':'Practise applying'} ${basics}${target===0?'':' independently in a complete task'}. Ask your mentor for an introductory activity before beginning a course above your current starting level.`},{title:'A course to build towards',text:`${c.title} is a future ${c.level} option (${c.hours} learning hours). At ${weekly} hours per week, the course itself takes about ${weekWord(c.weeks)}${both?`, beyond your ${limit}-week preference`:''}. Allow extra time for foundation practice before it.`}];
  const actions=[{...courseAction(c),label:'See this future option'},editAction(1,'Review my experience')];
  if(both)actions.push(editAction(3,'Review my time preferences'));
  actions.push(editAction(0,'Explore another field'));
  return {...base,id:allBeginnerComplete?(both?'completed-foundations-and-time':'completed-foundations'):both?'preparation-and-time':!hasBeginner?'no-beginner-course':'preparation-only',title,intro:both?'Two things need attention: subject preparation and course duration. Extending the finish date alone will not cover the preparation you need.':'Your answers suggest that foundations are the best next step. You do not need to claim more experience to see an advanced course.',steps,actions,note:'Review your experience only if an answer was inaccurate. Preparation guidance is a starting point to discuss with your mentor; check the course requirements on Coursera.'};
 }
 const c=fits[0];
 const nextLevel=ready.filter(item=>levels[item.level]===target);
 if(target>0&&nextLevel.length&&nextLevel.every(item=>item.overTime)&&fits.every(item=>levels[item.level]<target)){
  const next=[...nextLevel].sort(byWorkload)[0];
  const window=nextWindow(next.weeks);
  return {...base,id:'experienced-short-window',title:'A refresher fits now. Allow more time to progress.',intro:`Your answers suggest you can consider ${next.level} courses, but the available options at that level need more time than your ${limit}-week preference. A lower-level recommendation does not mean you have lost that experience.`,steps:[{title:'A smaller step within your window',text:`${c.title} takes around ${weekWord(c.weeks)} at ${weekly} hours per week. Use it as a refresher only if the content would add value for you.`},{title:'An option at your next level',text:`${next.title} takes ${next.hours} learning hours, or around ${weekWord(next.weeks)} at your current pace. Allowing a longer finish date opens up this option.`}],actions:[{...courseAction(next),label:'See the higher-level option'},{type:'window',value:window,label:window?`Allow up to ${window} weeks`:'Use a flexible finish date'},editAction(3,'Review my time preferences')]};
 }
 const projectOptions=ready.filter(item=>item.capstone);
 if(a.goal==='portfolio'&&fits.every(item=>!item.capstone)&&projectOptions.length&&projectOptions.every(item=>item.overTime)){
  const project=[...projectOptions].sort(byWorkload)[0];
  const window=nextWindow(project.weeks);
  return {...base,id:'project-goal-short-window',title:'Build towards a project at a manageable pace.',intro:'Your portfolio goal makes sense. The courses with a final project that suit your current experience need more time than your preferred finish window.',steps:[{title:'A first step you can start now',text:`${c.title} fits your current experience and takes about ${weekWord(c.weeks)} at ${weekly} hours per week. A final project is not specified; check the assessments on Coursera.`},{title:'A course with a final project',text:`${project.title} includes a final project and takes ${project.hours} learning hours. Allow around ${weekWord(project.weeks)} at your current pace. You can keep your weekly commitment and extend the finish date.`}],actions:[courseAction(c),{...courseAction(project),label:'See the final-project course'},{type:'window',value:window,label:window?`Allow up to ${window} weeks`:'Use a flexible finish date'}],note:'A foundation or short practical activity can be useful progress towards a larger portfolio project.'};
 }
 const direction={title:'Start with a course you can finish',text:`${c.title} fits your current experience and takes around ${weekWord(c.weeks)} at ${weekly} hours per week.`};
 if(a.knowledge==='new'&&hasRelevantProject(a))return {...base,id:'project-but-new',title:'Start where you feel confident today.',intro:'You’ve completed a project in this field, but said the subject still feels new. It’s fine to revisit foundations before a more advanced course.',steps:[direction,{title:'Turn the previous project into a learning check',text:`Try explaining and repeating its core work independently. Focus on ${basics} before moving up.`}],actions:[courseAction(c),editAction(1,'Review my experience')]};
 if(target===0&&ambitious)return {...base,id:differentProject?'new-domain-with-career-goal':'foundation-with-career-goal',title:'Keep the goal. Start with the foundations.',intro:`${a.goal==='portfolio'?'Building a portfolio':'Preparing for an internship or job'} is a useful goal, even when you’re new to the subject. It does not mean you need an advanced course immediately.`,steps:[direction,{title:'Build towards the goal',text:`Complete the foundation work, practise it in a small task, then consider a larger project or a higher-level course with your mentor.${differentProject?' Your project in another domain gives you learning experience, but does not replace the basics in this field.':''}`}],actions:[courseAction(c)]};
 if(a.knowledge==='confident'&&!hasRelevantProject(a))return {...base,id:differentProject?'confident-with-other-domain-project':'confident-without-project',title:'Put your knowledge into practice before moving up.',intro:differentProject?'Your previous project was in another domain. Use a manageable applied course here to build subject-specific practical experience.':'You’re confident with the foundations, but haven’t completed a Coursera project in this field. A manageable applied course can help you test that knowledge.',steps:[direction,{title:'A useful milestone before advanced work',text:'Complete a practical task you can explain independently, then use that experience to decide whether a more advanced course is the right next step. If you have equivalent project work outside Coursera, discuss it with your mentor.'}],actions:[courseAction(c),editAction(1,'Review my experience')]};
 if(differentProject&&target===0)return {...base,id:'new-domain-project',title:'A new field can have a new starting point.',intro:'Your previous project is useful learning experience, but it was in another domain. A foundation course can be the right choice here, whatever your college year.',steps:[direction],actions:[courseAction(c)]};
 return null;
}
