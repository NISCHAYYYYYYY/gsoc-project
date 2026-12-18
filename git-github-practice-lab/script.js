// commit.lab — all practice progress is stored in this browser.
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const challenges = [
  {title:"Create your first repository",desc:"Understand what a repository is and initialise one with Git.",time:"5 min",level:"Beginner",icon:"▣",task:"In the playground, run git init. This creates a new local Git repository.",check:"init"},
  {title:"Check your project status",desc:"Learn how to inspect changes before adding them to a commit.",time:"4 min",level:"Beginner",icon:"◉",task:"Run git status to inspect the current state of your working directory.",check:"status"},
  {title:"Stage your changes",desc:"Move your changed files into the staging area.",time:"5 min",level:"Beginner",icon:"＋",task:"Run git add . to stage all the sample project files.",check:"add"},
  {title:"Create a meaningful commit",desc:"Save a checkpoint with a clear commit message.",time:"6 min",level:"Beginner",icon:"⌁",task:'Run git commit -m "Add project files" to create your first commit.',check:"commit"},
  {title:"Create a feature branch",desc:"Practise working on a separate branch without changing main.",time:"6 min",level:"Intermediate",icon:"⑂",task:"Run git checkout -b feature to create and switch to a new branch.",check:"branch"},
  {title:"Review your commit history",desc:"Use the log to understand the history of your project.",time:"4 min",level:"Beginner",icon:"≋",task:"Run git log to see the commits in your current branch.",check:"log"}
];
const quizQuestions = [
  {q:"Which command creates a new Git repository in the current folder?",a:["git start","git init","git create","git new"],correct:1,why:"git init creates an empty Git repository in the current directory."},
  {q:"What does `git add .` do?",a:["Uploads files to GitHub","Deletes old files","Stages all changes in the current directory","Creates a new branch"],correct:2,why:"git add . stages changes so they can be included in the next commit."},
  {q:"Which command saves staged changes with a message?",a:["git push","git commit -m","git save","git status"],correct:1,why:"git commit -m creates a commit using the message you provide."},
  {q:"What is a Git branch mainly used for?",a:["Working on changes separately","Deleting a repository","Installing Git","Writing documentation only"],correct:0,why:"Branches let you work on features or fixes separately from another line of work."},
  {q:"What does `git push` usually do?",a:["Checks file status","Downloads a repository","Sends local commits to a remote repository","Creates a commit"],correct:2,why:"git push sends your local commits to a remote repository such as GitHub."}
];
const glossary = [
  ["Repository","A project folder that Git tracks, including its files and change history."],
  ["Commit","A saved checkpoint of your staged changes."],
  ["Branch","A separate line of development where you can work without changing another branch."],
  ["Clone","A command that creates a local copy of a remote repository."],
  ["Stage","The step where you choose which changes will go into the next commit."],
  ["Remote","A version of your repository hosted somewhere else, such as GitHub."],
  ["Pull","Fetches changes from a remote repository and integrates them into your current branch."],
  ["Push","Sends your local commits to a remote repository."],
  ["Merge","Combines changes from one branch into another."],
  ["Pull Request","A request to review and merge proposed changes into another branch."],
  ["Fork","Your own GitHub copy of someone else's repository."],
  ["Conflict","A situation where Git cannot automatically combine changes in the same part of a file."]
];

const defaultState = {
  completed: [], commands: 0, quizAttempts: 0, quizCorrect: 0, bestScore: null,
  repo: {initialized:false,staged:false,commits:0,branches:["main"],current:"main",logged:false,added:false},
  quizAnswers: []
};
let state = loadState();
let questionIndex = 0;
let selectedAnswer = null;
let answered = false;

function loadState(){
  try { return {...structuredClone(defaultState), ...JSON.parse(localStorage.getItem("commitLabState")||"{}"), repo:{...defaultState.repo,...(JSON.parse(localStorage.getItem("commitLabState")||"{}").repo||{})}}; }
  catch { return structuredClone(defaultState); }
}
function saveState(){ localStorage.setItem("commitLabState",JSON.stringify(state)); updateDashboard(); }
function toast(message){ const el=$("#toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2100); }
function updateDashboard(){
  $("#statChallenges").textContent=state.completed.length;
  $("#statCommands").textContent=state.commands;
  $("#statAccuracy").textContent=state.quizAttempts ? Math.round(state.quizCorrect/state.quizAttempts*100)+"%" : "—";
  $("#statLevel").textContent=state.completed.length>=5?"Contributor":state.completed.length>=2?"Explorer":"Starter";
  $("#challengeProgress").textContent=`${state.completed.length} / 6 completed`;
  $("#streakCount").textContent=state.commands||state.completed.length?1:0;
  $("#bestScore").textContent=state.bestScore===null?"—":`${state.bestScore}/5`;
  renderOverviewChallenges(); renderChallengeList(); updateRepoUI();
}
function showPage(page){
  $$(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${page}`));
  $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  const label=({overview:"Overview",playground:"Git playground",challenges:"Challenges",quiz:"Quick quiz",glossary:"Git glossary"})[page];
  $("#breadcrumbPage").textContent=label;
  window.scrollTo({top:0,behavior:"smooth"});
}
$$(".nav-item").forEach(button=>button.addEventListener("click",()=>showPage(button.dataset.page)));

function renderOverviewChallenges(){
  $("#overviewChallenges").innerHTML=challenges.slice(0,3).map((c,i)=>`
    <article class="challenge-card"><div class="challenge-top"><span class="challenge-icon">${c.icon}</span><span class="challenge-time">${c.time}</span></div>
    <h3>${c.title}</h3><p>${c.desc}</p><div class="challenge-bottom"><span class="difficulty">${c.level}</span><span class="mini-status ${state.completed.includes(i)?"done":""}">${state.completed.includes(i)?"✓ Completed":"Start challenge →"}</span></div></article>`).join("");
}
function renderChallengeList(){
  $("#challengeList").innerHTML=challenges.map((c,i)=>`
    <article class="challenge-row"><div class="challenge-number">${String(i+1).padStart(2,"0")}</div><div class="challenge-info"><h3>${c.title}</h3><p>${c.desc}</p><div class="challenge-meta"><span>${c.time}</span><span>·</span><span>${c.level}</span></div></div><button class="${state.completed.includes(i)?"completed":""}" data-challenge="${i}">${state.completed.includes(i)?"✓ Completed":"View task →"}</button></article>`).join("");
  $$("[data-challenge]").forEach(btn=>btn.addEventListener("click",()=>openChallenge(Number(btn.dataset.challenge))));
}
function openChallenge(index){
  showPage("playground");
  const c=challenges[index];
  addOutput(`Challenge ${index+1}: ${c.title}`,c.task);
  $("#commandInput").focus();
}
function addOutput(command,result,error=false){
  const output=$("#terminalOutput");
  const welcome=output.querySelector(".terminal-welcome"); if(welcome)welcome.remove();
  const p=document.createElement("p");p.className="terminal-entry"+(error?" error":"");
  const prompt=document.createElement("span");prompt.className="prompt";prompt.textContent="$";
  const cmd=document.createElement("span");cmd.textContent=command;
  const res=document.createElement("div");res.className="result";res.textContent=result;
  p.append(prompt,cmd,res);output.appendChild(p);output.scrollTop=output.scrollHeight;
}
function runCommand(raw){
  const cmd=raw.trim(); if(!cmd)return;
  state.commands++;
  let result="",error=false;
  const r=state.repo;
  if(cmd==="help"){
    result="Available commands:\n  git init                         Initialise a repository\n  git status                       Check repository status\n  git add .                        Stage all sample files\n  git commit -m \"message\"          Create a commit\n  git branch                       List branches\n  git checkout -b <name>           Create and switch branch\n  git log                          View commit history\n  clear                            Clear the terminal";
  } else if(cmd==="clear"){ $("#terminalOutput").innerHTML=""; saveState(); return; }
  else if(cmd==="git init"){
    if(r.initialized)result="Reinitialized existing Git repository.";
    else{r.initialized=true;result="Initialized empty Git repository in /practice/my-project/.git/";}
  } else if(cmd==="git status"){
    if(!r.initialized){result="fatal: not a git repository (or any of the parent directories): .git";error=true;}
    else if(r.staged)result=`On branch ${r.current}\nChanges to be committed:\n  new file:   index.html\n  new file:   README.md`;
    else result=`On branch ${r.current}\nNo changes staged for commit.\nSample files available: index.html, README.md`;
  } else if(cmd==="git add ."||cmd==="git add -A"){
    if(!r.initialized){result="fatal: not a git repository. Run git init first.";error=true;}
    else{r.staged=true;r.added=true;result="2 sample files staged successfully.\n(index.html, README.md)";}
  } else if(cmd.startsWith("git commit")){
    const match=cmd.match(/-m\s+["'](.+?)["']/);
    if(!r.initialized){result="fatal: not a git repository. Run git init first.";error=true;}
    else if(!r.staged){result="nothing to commit. Stage your changes first with git add .";error=true;}
    else if(!match){result='error: please add a commit message. Example: git commit -m "first commit"';error=true;}
    else{r.commits++;r.staged=false;r.logged=true;result=`[${r.current} ${Math.random().toString(16).slice(2,9)}] ${match[1]}\n2 files changed, 12 insertions(+)`;}
  } else if(cmd==="git branch"){
    if(!r.initialized){result="fatal: not a git repository.";error=true;}
    else result=r.branches.map(b=>(b===r.current?"* ":"  ")+b).join("\n");
  } else if(cmd.startsWith("git checkout -b ")){
    const name=cmd.slice("git checkout -b ".length).trim();
    if(!r.initialized){result="fatal: not a git repository. Run git init first.";error=true;}
    else if(!/^[a-zA-Z0-9._/-]+$/.test(name)||!name){result="error: invalid branch name.";error=true;}
    else if(r.branches.includes(name)){result=`fatal: branch '${name}' already exists`;error=true;}
    else{r.branches.push(name);r.current=name;result=`Switched to a new branch '${name}'`;}
  } else if(cmd.startsWith("git checkout ")){
    const name=cmd.slice("git checkout ".length).trim();
    if(r.branches.includes(name)){r.current=name;result=`Switched to branch '${name}'`;}
    else{result=`error: pathspec '${name}' did not match any known branch`;error=true;}
  } else if(cmd==="git log"){
    if(!r.commits){result="No commits yet. Create your first commit to see history.";}
    else result=`commit ${"a".repeat(7)} (HEAD -> ${r.current})\nAuthor: You <you@example.com>\n    ${r.commits===1?"Initial project commit": "Practice commit"}\n\n${r.commits} commit(s) in this simulated history.`;
  } else if(cmd==="git remote -v"){
    result="No remote configured.\nTip: use git remote add origin <repository-url> in a real project.";
  } else if(cmd.startsWith("git push")||cmd.startsWith("git pull")||cmd.startsWith("git clone")){
    result="This playground simulates local Git commands only.\nConnect to a real remote repository in your own terminal to practise this command.";error=true;
  } else {result=`'${cmd}' is not available in this practice lab.\nType help to see the supported commands.`;error=true;}
  addOutput(cmd,result,error);
  saveState();
}
$("#commandForm").addEventListener("submit",e=>{e.preventDefault();const input=$("#commandInput");runCommand(input.value);input.value="";input.focus();});
$$("[data-command]").forEach(btn=>btn.addEventListener("click",()=>{$("#commandInput").value=btn.dataset.command;$("#commandInput").focus();}));
$("#clearTerminal").addEventListener("click",()=>{$("#terminalOutput").innerHTML='<p class="terminal-welcome">Terminal cleared. Type <code>help</code> to continue.</p>';});
function updateRepoUI(){
  const r=state.repo;
  $("#repoStatus").textContent=r.initialized?"Initialized":"Not initialized";
  $("#stagedCount").textContent=r.staged?"2 files":"0";
  $("#commitCount").textContent=r.commits;
  $("#branchCount").textContent=r.branches.length;
  $("#currentBranch").textContent="⑂ "+r.current;
  $("#branchVisual").innerHTML=r.branches.map((b,i)=>`<span class="branch-node" style="background:${b===r.current?"#9b8cff":"#5d7195"}"></span>${i<r.branches.length-1?'<span class="branch-line"></span>':""}<span class="branch-label">${b}${b===r.current?" · current":""}</span>`).join("");
}
function checkChallenge(key){
  const r=state.repo;
  return ({init:r.initialized,status:r.initialized,add:r.added,commit:r.commits>0,branch:r.branches.length>1,log:r.logged})[key];
}
function syncChallengeCompletion(){
  challenges.forEach((c,i)=>{if(checkChallenge(c.check)&&!state.completed.includes(i))state.completed.push(i);});
  saveState();
}
const originalRun=runCommand;
runCommand=function(raw){originalRun(raw);syncChallengeCompletion();};

function renderQuiz(){
  const q=quizQuestions[questionIndex];
  if(!q){
    const score=state.quizAnswers.filter((a,i)=>a===quizQuestions[i].correct).length;
    state.quizAttempts+=5;state.quizCorrect+=score;
    state.bestScore=state.bestScore===null?score:Math.max(state.bestScore,score);
    saveState();
    $("#questionCounter").textContent="QUIZ COMPLETE";
    $("#quizProgressText").textContent="100% completed";$("#quizProgressBar").style.width="100%";
    $("#quizContent").innerHTML=`<div class="eyebrow">YOUR RESULT</div><div class="result-score">${score}/5</div><h2 class="question-text">${score===5?"Perfect work!":score>=3?"Good progress!":"Keep practising!"}</h2><p class="subheading">You answered ${score} out of 5 questions correctly. Review the glossary and try again to improve your score.</p><button class="quiz-next" id="restartQuiz">Try again ↻</button>`;
    $("#restartQuiz").addEventListener("click",startQuiz);return;
  }
  $("#questionCounter").textContent=`QUESTION ${questionIndex+1} OF 5`;
  $("#quizProgressText").textContent=`${Math.round(questionIndex/5*100)}% completed`;
  $("#quizProgressBar").style.width=(questionIndex/5*100)+"%";
  $("#quizContent").innerHTML=`<h2 class="question-text">${q.q}</h2><div class="answer-list">${q.a.map((a,i)=>`<button class="answer-option" data-answer="${i}"><span class="option-letter">${String.fromCharCode(65+i)}</span>${a}</button>`).join("")}</div><div id="answerFeedback"></div><button class="quiz-next" id="nextQuestion" disabled>${questionIndex===4?"See results":"Next question"} →</button>`;
  $$("[data-answer]").forEach(btn=>btn.addEventListener("click",()=>selectAnswer(Number(btn.dataset.answer))));
  $("#nextQuestion").addEventListener("click",()=>{if(!answered)return;questionIndex++;selectedAnswer=null;answered=false;renderQuiz();});
}
function selectAnswer(index){
  if(answered)return;
  answered=true;selectedAnswer=index;const q=quizQuestions[questionIndex];state.quizAnswers[questionIndex]=index;
  $$("[data-answer]").forEach((btn,i)=>{btn.disabled=true;if(i===q.correct)btn.classList.add("correct");else if(i===index)btn.classList.add("wrong");});
  $("#answerFeedback").innerHTML=`<div class="answer-feedback">${index===q.correct?"Correct! ":"Not quite. "}${q.why}</div>`;
  $("#nextQuestion").disabled=false;
}
function startQuiz(){questionIndex=0;selectedAnswer=null;answered=false;state.quizAnswers=[];renderQuiz();}
function renderGlossary(filter=""){
  const items=glossary.filter(([term,desc])=>(term+" "+desc).toLowerCase().includes(filter.toLowerCase()));
  $("#glossaryCount").textContent=`${items.length} terms`;
  $("#glossaryGrid").innerHTML=items.length?items.map(([term,desc])=>`<article class="glossary-card"><h3>${term}</h3><p>${desc}</p></article>`).join(""):'<p class="subheading">No matching terms. Try another search.</p>';
}
$("#glossarySearch").addEventListener("input",e=>renderGlossary(e.target.value));
$("#resetProgress").addEventListener("click",()=>{if(confirm("Reset all your practice progress? This cannot be undone.")){state=structuredClone(defaultState);localStorage.removeItem("commitLabState");$("#terminalOutput").innerHTML='<p class="terminal-welcome">Progress reset. Type <code>help</code> to get started.</p>';saveState();startQuiz();toast("Your progress has been reset.");}});
$$("[data-copy]").forEach(btn=>btn.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(btn.dataset.copy);toast("Command copied!");}catch{toast("Copy is not available in this browser.");}}));

renderGlossary();
startQuiz();
updateDashboard();
