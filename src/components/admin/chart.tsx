"use client";
import { CartesianGrid,Line,LineChart,ResponsiveContainer,Tooltip,XAxis,YAxis } from "recharts";
export function TrafficChart({data}:{data:{day:string;count:number}[]}){
  return <div style={{height:260,width:"100%",marginBottom:15}} aria-hidden="true"><ResponsiveContainer>
    <LineChart data={data}><CartesianGrid stroke="var(--line)" strokeDasharray="3 3"/><XAxis dataKey="day" stroke="var(--muted)"/>
      <YAxis allowDecimals={false} stroke="var(--muted)"/><Tooltip contentStyle={{background:"var(--panel)",borderColor:"var(--line)"}}/>
      <Line type="monotone" dataKey="count" stroke="var(--blue)" strokeWidth={2}/></LineChart>
  </ResponsiveContainer></div>;
}
