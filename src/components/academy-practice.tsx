"use client";

import { useState } from "react";
import "./market-centre.css";

const lessons=[
  {title:"Web engineering",question:"A contact form validates its email field in the browser. What else is needed?",answers:["Nothing — browser validation protects the backend","Validate the request on the server and enforce authorization where required","Store every request without validation"],correct:1,explanation:"Browser checks improve usability, but requests can bypass them. Validate and authorize on the server.",project:"Build a form with visible labels, keyboard navigation, server validation and clear error states."},
  {title:"Data & databases",question:"Two customers belong to separate organizations. How should access to their records be enforced?",answers:["Hide other customers in the interface only","Use a shared administrator account","Enforce organization membership on server and database queries"],correct:2,explanation:"Tenant isolation must apply to the actual data requests, not just the user interface.",project:"Create two fictional organizations in a local database and test that records cannot be accessed across organizations."},
  {title:"Reliable deployment",question:"A new version fails a browser regression test. What is the best next step?",answers:["Investigate the failure before publishing","Disable the failing check","Deploy and hope the error disappears"],correct:0,explanation:"A release gate protects users from regressions. Reproduce and fix the issue, then rerun verification.",project:"Make a small feature branch, add a regression test, run typecheck and build, and document rollback steps."},
  {title:"Accessibility",question:"What is a useful first accessibility check for an interactive page?",answers:["Only the background color","Whether links and controls can be operated by keyboard with clear focus","Whether animations run at full speed"],correct:1,explanation:"Keyboard access and visible focus are important. Also test semantic structure, contrast and assistive technology.",project:"Review a small page using only a keyboard and an automated accessibility tool, then repair the issues you find."},
] as const;

export function AcademyPractice(){
  const [index,setIndex]=useState(0);
  const [answers,setAnswers]=useState<Record<number,number>>({});
  const item=lessons[index];
  const answer=answers[index];
  const complete=Object.keys(answers).length;
  const score=lessons.filter((lesson,i)=>answers[i]===lesson.correct).length;
  return <section className="section-block academy-practice" lang="en" aria-labelledby="academy-practice-title">
    <h2 id="academy-practice-title">P-TENQ Academy · practical engineering</h2>
    <p>Free original knowledge checks and mini-projects. Work through the scenarios, receive immediate feedback, and apply each idea in your own development environment. These are practice activities, not accredited courses or certificates.</p>
    <div className="market-callout"><div><h3>Practice progress</h3><p role="status">{complete} of {lessons.length} answered · {score} correct</p><progress aria-label="Practice completed" value={complete} max={lessons.length}/></div><button className="button button-secondary" type="button" onClick={()=>{setAnswers({});setIndex(0);}}>Reset practice</button></div>
    <div className="actions" role="group" aria-label="Practice topics">{lessons.map((lesson,i)=><button type="button" className="button button-secondary" key={lesson.title} aria-pressed={index===i} onClick={()=>setIndex(i)}>{lesson.title}</button>)}</div>
    <fieldset className="admin-card"><legend><strong>{item.question}</strong></legend>{item.answers.map((option,i)=><label className="check" key={option}><input type="radio" name="academy-answer" checked={answer===i} onChange={()=>setAnswers(old=>({...old,[index]:i}))}/>{option}</label>)}</fieldset>
    {answer!==undefined&&<div role="status" className="notice"><strong>{answer===item.correct?"Correct.":"Try again."}</strong> {item.explanation}</div>}
    <h3>Build it yourself</h3><p>{item.project}</p>
    <button type="button" className="button button-primary" onClick={()=>setIndex((index+1)%lessons.length)}>Next practice topic</button>
  </section>;
}
