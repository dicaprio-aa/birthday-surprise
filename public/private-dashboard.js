document.querySelector("#private-sign-out").addEventListener("click", async () => {
  try {
    const response = await fetch("/api/auth-signout", { method: "POST" });
    if (!response.ok) {
      throw new Error("Could not sign out.");
    }
    window.location.replace("/");
  } catch {
    window.alert("Could not sign out. Please try again.");
  }
});
