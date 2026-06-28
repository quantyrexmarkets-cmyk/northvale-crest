async function generate(mood) {
  const response = await fetch("/generate-lyrics", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ mood })
  });

  const data = await response.json();
  document.getElementById("lyrics").innerText = data.text;
}
