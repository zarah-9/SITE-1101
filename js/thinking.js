(function(){
  const form=document.querySelector("#basel-form");
  const feedback=document.querySelector("#feedback");
  const hint=document.querySelector("#hint");
  document.querySelector("#hint-button").addEventListener("click",()=>{hint.hidden=!hint.hidden;document.querySelector("#hint-button").textContent=hint.hidden?"Show hint":"Hide hint";});
  form.addEventListener("submit",(event)=>{
    event.preventDefault();
    const answer=new FormData(form).get("answer");
    if(!answer){feedback.textContent="Choose an answer first.";feedback.className="feedback";return;}
    if(answer==="pi2"){
      feedback.textContent="Correct — the sum is π²/6, approximately 1.644934.";
      feedback.className="feedback correct";
      if(window.CuriosityExplorer){const e=window.CuriosityExplorer.state;if(!e.completed.includes("thinking-room")){e.completed.push("thinking-room");e.xp+=50;e.achievements.push("Problem Solver");window.CuriosityExplorer.save();window.CuriosityExplorer.render();}}
    }else{feedback.textContent="Not quite. Try the hint, or compare the series with the reciprocals of the squares.";feedback.className="feedback";}
  });

  function addChallenge(config){
    const challengeForm=document.querySelector(config.form);
    const challengeHint=document.querySelector(config.hint);
    const challengeHintButton=document.querySelector(config.hintButton);
    const challengeFeedback=document.querySelector(config.feedback);
    challengeHintButton.addEventListener("click",()=>{
      challengeHint.hidden=!challengeHint.hidden;
      challengeHintButton.textContent=challengeHint.hidden?"Show hint":"Hide hint";
    });
    challengeForm.addEventListener("submit",(event)=>{
      event.preventDefault();
      const answer=new FormData(challengeForm).get("answer");
      if(!answer){challengeFeedback.textContent="Choose an answer first.";challengeFeedback.className="feedback";return;}
      if(answer==="correct"){
        challengeFeedback.textContent=config.success;
        challengeFeedback.className="feedback correct";
        if(window.CuriosityExplorer){
          const e=window.CuriosityExplorer.state;
          if(!e.completed.includes(config.mission)){
            e.completed.push(config.mission);
            e.xp+=50;
            if(!e.achievements.includes("Problem Solver")) e.achievements.push("Problem Solver");
            window.CuriosityExplorer.save();
            window.CuriosityExplorer.render();
          }
        }
      }else{
        challengeFeedback.textContent=config.failure;
        challengeFeedback.className="feedback";
      }
    });
  }

  addChallenge({
    form:"#buffon-form",
    hint:"#buffon-hint",
    hintButton:"#buffon-hint-button",
    feedback:"#buffon-feedback",
    mission:"buffon-needle",
    success:"Correct — the probability is 2L/(πd). The constant π appears naturally from averaging the needle's orientation.",
    failure:"Not quite. Compare the geometry of the needle's angle with the spacing between the parallel lines."
  });

  addChallenge({
    form:"#monty-form",
    hint:"#monty-hint",
    hintButton:"#monty-hint-button",
    feedback:"#monty-feedback",
    mission:"monty-hall",
    success:"Correct — switch. Your original door has a 1/3 chance, while the remaining unopened door has a 2/3 chance.",
    failure:"Not quite. Consider the probability assigned to your original choice and the host's deliberate reveal."
  });
})();
