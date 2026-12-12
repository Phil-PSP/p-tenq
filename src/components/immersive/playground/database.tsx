"use client";

import {useState} from "react";
import {Button} from "@/components/ui/button";

const entities={
  Students:{fields:["id (primary key)","name"],related:"One student can have many enrollments."},
  Courses:{fields:["id (primary key)","title"],related:"One course can have many enrollments."},
  Enrollments:{fields:["student_id (foreign key)","course_id (foreign key)","enrolled_at"],related:"Enrollment joins students and courses into a many-to-many relationship."}
} as const;

export default function DatabaseDemo(){
  const [active,setActive]=useState<keyof typeof entities>("Enrollments");
  return <div className="demo-panel"><p>Sample data model for an academic enrollment system.</p>
    <div className="process-flow">{Object.keys(entities).map(name=><Button key={name} aria-pressed={active===name}
      variant={active===name?"primary":"secondary"} onClick={()=>setActive(name as keyof typeof entities)}>{name}</Button>)}</div>
    <h2 className="subhead">{active}</h2><ul className="tags">{entities[active].fields.map(field=><li key={field}>{field}</li>)}</ul>
    <p>{entities[active].related}</p><p>Students 1 → N Enrollments N ← 1 Courses</p>
  </div>;
}
