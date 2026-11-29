export const loginPage = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#102b53">
  <title>Birthday surprise · Sign in</title>
  <style>
    *{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 20% 20%,#759ed658 0,transparent 30%),linear-gradient(145deg,#12254d,#08182f 70%,#132f55);color:#f6f8ff;font:16px/1.5 system-ui,sans-serif}.card{width:min(100%,440px);padding:clamp(24px,6vw,42px);border:1px solid #ffffff45;border-radius:22px;background:#ffffff12;box-shadow:0 20px 70px #0004;backdrop-filter:blur(14px)}h1{margin:0 0 8px;font:400 clamp(30px,8vw,44px)/1.1 Georgia,serif}p{color:#d3e2f9}.field{display:grid;gap:8px;margin:20px 0}input{width:100%;padding:13px 14px;border:1px solid #b9c9e6;border-radius:10px;background:#071a36;color:#fff;font:inherit}button{padding:13px 18px;border:0;border-radius:999px;background:#e6efff;color:#142a4c;font:700 14px system-ui,sans-serif;cursor:pointer}button:disabled{opacity:.6;cursor:wait}.row{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}.message{min-height:1.5em;color:#dce9ff}.secondary{background:transparent;border:1px solid #c0d3f1;color:#eef5ff}
  </style>
</head>
<body>
  <main class="card">
    <h1>A little surprise</h1>
    <p>Sign in with the birthday recipient’s email to open the private surprise.</p>
    <form id="login-form">
      <label class="field" for="email">Recipient email
        <input id="email" name="email" type="email" autocomplete="email" required>
      </label>
      <label class="field" id="code-field" for="code" hidden>Six-digit email code
        <input id="code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6">
      </label>
      <button id="submit" type="submit">Email me a code</button>
    </form>
    <div class="row"><button id="sign-out" class="secondary" type="button">Sign out</button></div>
    <p id="message" class="message" role="status" aria-live="polite"></p>
  </main>
  <script>
    const form=document.querySelector("#login-form");
    const email=document.querySelector("#email");
    const code=document.querySelector("#code");
    const codeField=document.querySelector("#code-field");
    const submit=document.querySelector("#submit");
    const message=document.querySelector("#message");
    let codeRequested=false;
    form.addEventListener("submit",async event=>{
      event.preventDefault();
      submit.disabled=true;
      message.textContent="";
      try{
        const response=await fetch(codeRequested?"/api/auth-verify":"/api/auth-start",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify(codeRequested?{token:code.value.trim()}:{email:email.value.trim()})
        });
        const result=await response.json();
        if(!response.ok)throw new Error(result.error||"Sign-in could not be completed.");
        if(codeRequested){
          window.location.replace("/");
          return;
        }
        codeRequested=true;
        email.readOnly=true;
        code.required=true;
        codeField.hidden=false;
        submit.textContent="Verify code";
        code.focus();
        message.textContent="Check your email for the sign-in code.";
      }catch(error){
        message.textContent=error.message||"Sign-in could not be completed. Please try again.";
      }finally{
        submit.disabled=false;
      }
    });
    document.querySelector("#sign-out").addEventListener("click",async()=>{
      try{
        const response=await fetch("/api/auth-signout",{method:"POST"});
        if(!response.ok)throw new Error("Could not sign out.");
        message.textContent="Signed out.";
      }catch{
        message.textContent="Could not sign out. Please try again.";
      }
    });
  </script>
</body>
</html>`;
