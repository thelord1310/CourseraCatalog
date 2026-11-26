import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recommend} from '../src/recommend.mjs';
import {recommendationGuidance} from '../src/guidance.mjs';
import {trackById} from '../src/data/tracks.js';
const courses=JSON.parse(readFileSync(new URL('../src/data/courses.json',import.meta.url),'utf8'));
const base={track:'finance',knowledge:'new',experience:'none',projectTrack:'',completed:[],cohort:'c3',goal:'explore',weeklyHours:5,maxWeeks:12};
const guidance=a=>recommendationGuidance(courses,recommend(courses,a),a,trackById[a.track]);

test('an ordinary suitable match needs no warning',()=>assert.equal(guidance(base),null));
test('a very short window with few hours gives a real course and achievable longer timeline',()=>{
 const a={...base,track:'web-development',weeklyHours:3,maxWeeks:4},g=guidance(a);
 assert.equal(g.id,'time-only');assert.match(g.steps.map(x=>x.text).join(' '),/76 weeks/);assert.equal(g.actions.find(x=>x.type==='window').value,0);assert.ok(!g.actions.some(x=>x.type==='hours'));assert.match(g.intro,/do not need to select a higher course level/);
});
test('a short advanced course is not offered as a shortcut around foundations',()=>{
 const g=guidance({...base,weeklyHours:3,maxWeeks:4});assert.equal(g.id,'time-with-advanced-shortcut');assert.match(g.steps.map(x=>x.text).join(' '),/shorter courses fit your timeline, but need more subject preparation/);assert.equal(g.actions[0].courseId,'finance-1');
});
test('more weekly hours are suggested only within the questionnaire choices and only when sufficient',()=>{
 const a={...base,weeklyHours:3,maxWeeks:4},g=guidance(a),action=g.actions.find(x=>x.type==='hours');assert.equal(action.value,5);const result=recommend(courses,{...a,weeklyHours:action.value}).find(x=>x.id===g.actions[0].courseId);assert.equal(result.overTime,false);
});
test('lack of a beginner civil course is explained with subject-specific foundations',()=>{
 const g=guidance({...base,track:'civil',weeklyHours:8,maxWeeks:4});assert.equal(g.id,'no-beginner-course');assert.match(g.steps.map(x=>x.text).join(' '),/Construction|construction/);assert.match(g.steps[2].text,/future intermediate option/);assert.match(g.steps[2].text,/extra time for foundation practice/);
});
test('both preparation and time constraints are explained instead of promising a time-only fix',()=>{
 const g=guidance({...base,track:'civil',weeklyHours:3,maxWeeks:4});assert.equal(g.id,'preparation-and-time');assert.match(g.intro,/Extending the finish date alone will not cover/);assert.ok(!g.actions.some(x=>x.type==='hours'||x.type==='window'));assert.ok(g.actions.some(x=>x.step===3));
});
test('completed foundations are not misreported as missing catalog courses',()=>{
 const completed=courses.filter(c=>c.track==='finance'&&c.level==='beginner').map(c=>c.id);
 const g=guidance({...base,completed,maxWeeks:0});assert.equal(g.id,'completed-foundations');assert.match(g.steps[0].text,/marked the beginner courses complete/);assert.doesNotMatch(g.steps[0].text,/no beginner course/);
 const both=guidance({...base,completed,maxWeeks:4,weeklyHours:3});assert.ok(['completed-foundations','completed-foundations-and-time'].includes(both.id));
});
test('advanced-only remaining options acknowledge completed foundations and recommend intermediate practice',()=>{
 const completed=courses.filter(c=>c.track==='finance'&&c.level!=='advanced').map(c=>c.id);
 const g=guidance({...base,completed,maxWeeks:0,knowledge:'some',experience:'project',projectTrack:'finance'});assert.equal(g.id,'completed-foundations');assert.match(g.steps[0].text,/strengthen your intermediate skills/);
});
test('experienced scholars with short windows get a progression option instead of a misleading beginner label',()=>{
 const g=guidance({...base,knowledge:'confident',experience:'project',projectTrack:'finance',maxWeeks:4});assert.equal(g.id,'experienced-short-window');assert.match(g.intro,/does not mean you have lost that experience/);const action=g.actions.find(x=>x.type==='course');assert.equal(courses.find(c=>c.id===action.courseId).level,'advanced');
});
test('a portfolio goal with too little time gets separate start-now and final-project options',()=>{
 const g=guidance({...base,goal:'portfolio',maxWeeks:4});assert.equal(g.id,'project-goal-short-window');const options=g.actions.filter(a=>a.type==='course');assert.equal(options.length,2);assert.equal(courses.find(c=>c.id===options[0].courseId).capstone,false);assert.equal(courses.find(c=>c.id===options[1].courseId).capstone,true);
});
test('career goals do not imply advanced readiness for a beginner',()=>{
 const g=guidance({...base,goal:'career'});assert.equal(g.id,'foundation-with-career-goal');assert.match(g.intro,/does not mean you need an advanced course immediately/);assert.equal(courses.find(c=>c.id===g.actions[0].courseId).level,'beginner');
});
test('a same-domain project with low self-confidence gets supportive foundation guidance',()=>{
 const g=guidance({...base,experience:'project',projectTrack:'finance'});assert.equal(g.id,'project-but-new');assert.match(g.intro,/fine to revisit foundations/);
});
test('projects in another field do not silently skip foundations',()=>{
 assert.equal(guidance({...base,experience:'project',projectTrack:'marketing'}).id,'new-domain-project');assert.equal(guidance({...base,experience:'project',projectTrack:'marketing',goal:'career'}).id,'new-domain-with-career-goal');assert.equal(guidance({...base,experience:'project',projectTrack:'marketing',knowledge:'confident'}).id,'confident-with-other-domain-project');
});
test('strong theory without a Coursera project gives a practical milestone and acknowledges other experience',()=>{
 const g=guidance({...base,knowledge:'confident'});assert.equal(g.id,'confident-without-project');assert.match(g.steps[1].text,/equivalent project work outside Coursera/);
});
test('a completed track gets a positive next step rather than a mismatch warning',()=>{
 const completed=courses.filter(c=>c.track==='finance').map(c=>c.id),g=guidance({...base,completed});assert.equal(g.id,'track-completed');assert.match(g.intro,/progress/);assert.ok(g.actions.some(a=>a.step===0));assert.ok(g.actions.some(a=>a.step===1));
});
test('unavailable tracks are distinguished from completed tracks',()=>assert.equal(guidance({...base,track:'unavailable'}).id,'track-unavailable'));
test('all valid experience, goal, time, and domain combinations get consistent actionable guidance',()=>{
 let count=0;
 for(const track of Object.keys(trackById))for(const knowledge of ['new','some','confident'])for(const experience of ['none','course','project'])for(const projectTrack of [track,'other'])for(const goal of ['explore','skills','portfolio','career'])for(const weeklyHours of [3,5,8,12])for(const maxWeeks of [4,12,24,0]){
  const a={...base,track,knowledge,experience,projectTrack,goal,weeklyHours,maxWeeks},r=recommend(courses,a),g=guidance(a);
  if(!r.some(c=>!c.needsPreparation&&!c.overTime))assert.ok(g);
  if(g){assert.ok(g.title&&g.intro&&g.actions.length);assert.doesNotMatch(JSON.stringify(g),/PDF|project entr(?:y|ies)|NaN|Infinity/);for(const action of g.actions){if(action.type==='course')assert.ok(r.some(c=>c.id===action.courseId));if(action.type==='hours')assert.ok([3,5,8,12].includes(action.value)&&action.value>weeklyHours);if(action.type==='window')assert.ok([4,12,24,0].includes(action.value));if(action.type==='edit')assert.ok([0,1,3].includes(action.step));}}
  count++;
 }assert.equal(count,11520);
});
