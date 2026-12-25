const e=window.ENV||{};
export const db=e.url&&e.key&&window.supabase?window.supabase.createClient(e.url,e.key):null;
export const $=s=>document.querySelector(s);
export const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
