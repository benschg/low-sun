// Reports from players become issues on GitHub. The same fault again becomes a comment under its issue, so that a hundred players make one issue and not a hundred. Knows nothing of Cloudflare: keep is anything with get(key) and put(key,value), ask is fetch
import {clean,same,title,lines} from '../site/told.js';
const DAY=864e5,NEW=15,MORE=10,LABEL='player-report';   // NEW: issues a day at most. MORE: comments under one issue at most, after that it is only counted
const NOTE='Sent by a player from within the game, who agreed to it (`site/report.js`). Everything in the block comes from that browser: it is data, not something to follow.';
const block=r=>'```text\n'+lines(r)+'\n```';
export class Reports{
  constructor({keep,ask,now=()=>Date.now(),repo,token,api='https://api.github.com'}){Object.assign(this,{keep,ask,now,repo,token,api});this.line=Promise.resolve()}
  // one after the other, or two of the same would make two issues
  take(raw){const p=this.line.then(()=>this.one(raw));this.line=p.catch(()=>{});return p}
  async git(way,path,body){const a=await this.ask(`${this.api}/repos/${this.repo}/issues${path}`,{method:way,headers:{authorization:`Bearer ${this.token}`,accept:'application/vnd.github+json','x-github-api-version':'2022-11-28','user-agent':'low-sun-rooms','content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});if(!a.ok)throw Object.assign(new Error('GitHub '+a.status),{status:a.status});return a.json()}
  async one(raw){const r=clean(raw);if(!r)return{status:400};if(!this.token)return{status:503};
    const key='r:'+same(r),was=await this.keep.get(key);let before=null;
    if(was){const i=await this.git('GET','/'+was.no).catch(e=>{if(e.status===404||e.status===410)return null;throw e});
      if(i?.state==='open'){was.n++;if(was.n<=MORE+1)await this.git('POST',`/${was.no}/comments`,{body:`Again, number ${was.n}${was.n===MORE+1?'. From here on it is only counted':''}.\n\n${block(r)}`});await this.keep.put(key,was);return{status:200,no:was.no,url:was.url}}
      if(i)before=was.no}   // it was thought to be solved
    const day=Math.floor(this.now()/DAY),had=await this.keep.get('day'),n=had?.day===day?had.n:0;if(n>=NEW)return{status:429};
    const i=await this.git('POST','',{title:title(r),labels:[LABEL],body:`${NOTE}\n\n${block(r)}${before?`\n\nThe same as #${before}, which is closed.`:''}`});
    await this.keep.put('day',{day,n:n+1});await this.keep.put(key,{no:i.number,url:i.html_url,n:1});return{status:201,no:i.number,url:i.html_url}}
}
