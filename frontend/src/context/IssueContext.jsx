import {createContext,useState,useEffect} from "react";
import {API} from "../lib/api";
export const IssueContext=createContext();
export function IssueProvider({children}){
  const [issues,setIssues]=useState([]);
  const [token,setToken]=useState(()=>sessionStorage.getItem("adminToken")||"");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  function session(value){
    if(value)sessionStorage.setItem("adminToken",value);
    else sessionStorage.removeItem("adminToken");
    setIssues([]);setToken(value);setError("");
  }
  useEffect(()=>{
    if(!token)return;
    const ac=new AbortController();
    setLoading(true);
    API.get("/reports",{signal:ac.signal,headers:{Authorization:"Bearer "+token}})
      .then(({data})=>setIssues(data))
      .catch(e=>{if(!ac.signal.aborted){session("");setError(e.response?.status===401?"Log in again.":"Could not load reports.");}})
      .finally(()=>{if(!ac.signal.aborted)setLoading(false)});
    return ()=>ac.abort();
  },[token]);
  async function addIssue(issue){
    const data=new FormData();
    data.append("title",issue.category);
    for(const k of ["category","description","lat","lng","reporterName","reporterEmail"])data.append(k,issue[k]);
    for(const file of issue.photos||[])data.append("photos",file);
    const {data:report}=await API.post("/reports",data);
    if(token)setIssues(old=>[report,...old]);
    return report;
  }
  async function updateStatus(id,status){
    const {data}=await API.put("/reports/"+id+"/status",{status},{headers:{Authorization:"Bearer "+token}});
    setIssues(old=>old.map(i=>i._id===id?data:i));
  }
  return <IssueContext.Provider value={{issues,token,session,loading,error,addIssue,updateStatus}}>{children}</IssueContext.Provider>;
}
