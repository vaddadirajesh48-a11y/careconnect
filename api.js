/* Optional backend integration. Leave API_BASE empty for browser-only demo. */
const API_BASE = "";
async function ccApi(path, method="GET", body=null){
  const base = String(API_BASE || "").replace(/\/+$/, "");
  const headers = {"Content-Type":"application/json"};
  const token = localStorage.getItem("cc_token");
  if(token) headers.Authorization = `Bearer ${token}`;
  let response;
  try { response = await fetch(base + path, {method, headers, body: body ? JSON.stringify(body) : undefined}); }
  catch(e){ throw new Error("Cannot reach the CareConnect server. The site is currently in demo mode."); }
  const data = await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error || "The request could not be completed.");
  return data;
}