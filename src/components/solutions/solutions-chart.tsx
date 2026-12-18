"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function SolutionsChart({period,department}:{period:string;department:string}) {
  const base=period==="Month"?[42,48,45,57,62,59]:period==="Year"?[38,43,47,51,56,63]:[42,52,48,66,61,74];
  const factor=department==="Operations"?0.82:department==="Commerce"?1.12:department==="People"?0.68:1;
  const rows=base.map((value,index)=>({period:["Jan","Feb","Mar","Apr","May","Jun"][index],revenue:Math.round(value*factor*1000),cost:Math.round(value*(factor*0.64)*1000)}));
  return <div className="sol-chart" aria-label={`Synthetic revenue and expenditure by month, currency units; ${department}; ${period} view`}>
    <div className="sol-chart-heading"><strong>Revenue and expenditure</strong><span>Sample currency units (×1,000)</span></div>
    <ResponsiveContainer width="100%" height={230}><BarChart data={rows} margin={{top:10,right:8,left:-16,bottom:0}}>
      <CartesianGrid strokeDasharray="3 5" stroke="var(--sol-grid)" vertical={false}/><XAxis dataKey="period" tick={{fill:"var(--sol-muted)",fontSize:12}} axisLine={false} tickLine={false}/><YAxis tick={{fill:"var(--sol-muted)",fontSize:11}} axisLine={false} tickLine={false}/><Tooltip contentStyle={{background:"var(--sol-panel)",border:"1px solid var(--sol-line)",borderRadius:12,color:"var(--sol-text)"}}/><Bar dataKey="revenue" name="Revenue" fill="#71e5c0" radius={[5,5,0,0]}/><Bar dataKey="cost" name="Expenditure" fill="#8094ff" radius={[5,5,0,0]}/>
    </BarChart></ResponsiveContainer><div className="sol-chart-legend"><span><i/>Revenue</span><span><i/>Expenditure</span></div>
  </div>;
}
