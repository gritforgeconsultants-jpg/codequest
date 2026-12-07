import {ce,render} from '../utils/dom.js';
import {allTracks} from '../curriculum.js';
import * as state from '../state.js';
import {getLevelInfo} from '../gamification/xp.js';
import {get as getStreak} from '../gamification/streak.js';
import {sculpture} from './matrix.js';

export function renderHome(app){
  const tracks=allTracks(),xp=state.get('totalXP')||0;
  const done=l=>state.isLessonComplete(l.id);
  const last=localStorage.cqLesson;
  const lessons=tracks.flatMap(t=>t.lessons);
  const next=lessons.find(l=>l.id===last&&!done(l))||lessons.find(l=>!done(l))||lessons[0];
  const current=tracks.find(t=>t.lessons.includes(next));
  const go=path=>()=>location.hash=path;
  const button=(label,onclick,cls='')=>ce('button',{class:cls,text:label,onclick});
  const canvas=ce('canvas',{'aria-hidden':'true'}),motion=button('',null,'motion');
  const grid=ce('div',{class:'catalog'});
  const tabs=ce('div',{class:'tabs'});
  const search=ce('input',{type:'search',placeholder:'Find a skill…','aria-label':'Find a skill'});
  let engineering=current.open===true;
  function refresh(){
    [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(engineering===(i===0))));
    const cards=tracks.filter(t=>!!t.open===engineering).map((t,i)=>{
      if(![t.title,t.project,...t.lessons.map(l=>l.title)].join(' ').toLowerCase().includes(search.value.toLowerCase().trim()))return null;
      const n=t.lessons.filter(done).length;
      return ce('button',{class:'path',onclick:go('track/'+t.id)},
        ce('span',{class:'serial',text:'/'+String(i+1).padStart(2,'0')}),
        ce('div',{},ce('strong',{text:t.title}),ce('small',{text:t.project?.split(' | ')[0]||t.subtitle}),
          ce('div',{class:'segments'},...t.lessons.map(l=>ce('i',{class:done(l)?'lit':''}))),
          ce('small',{text:n+' / '+t.lessons.length+' lessons'})),
        ce('span',{class:'arrow',text:'›'}));
    }).filter(Boolean);
    grid.replaceChildren(...(cards.length?cards:['No matching tracks in this collection.']));
  }
  tabs.append(button('Engineering',()=>{engineering=true;search.value='';refresh()}),button('Languages',()=>{engineering=false;search.value='';refresh()}));
  search.oninput=refresh;refresh();
  render(app,
    ce('header',{class:'app-header brand'},ce('h1',{text:'>_ CodeQuest'}),button('Profile',go('profile')),button('Settings',go('settings'))),
    ce('main',{class:'dashboard'},
      ce('div',{class:'telemetry',text:'LV '+getLevelInfo(xp).level+'    /    '+xp+' XP    /    '+getStreak()+' DAY STREAK'}),
      ce('section',{class:'hero'},canvas,motion,ce('div',{class:'brief'},
        ce('div',{class:'eyebrow',text:next.id===last?'● RESUME SESSION':'● NEXT LESSON'}),
        ce('h2',{text:current.title}),ce('p',{text:next.title}),
        button(next.id===last?'Resume  →':'Enter lesson  →',go('lesson/'+next.id),'btn btn-primary'))),
      ce('div',{class:'bar'},ce('h2',{text:'Skill paths'}),search),tabs,grid));
  sculpture(canvas,motion);
}
