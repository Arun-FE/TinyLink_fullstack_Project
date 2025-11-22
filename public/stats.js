const pathParts = window.location.pathname.split("/");

// URL must be /code/:code
if (pathParts.length < 3 || !pathParts[2]) {
  showError("Invalid stats URL");
}

const code = pathParts[2];

function showError(msg) {
  document.getElementById("loading").style.display = "none";
  const errBox = document.getElementById("error");
  errBox.textContent = msg;
  errBox.style.display = "block";
}

// Fetch stats
fetch(`/api/links/${code}`)
  .then(async (res) => {
    if (!res.ok) throw new Error("Short link not found");
    return res.json();
  })
  .then((data) => {
    document.getElementById("loading").style.display = "none";
    document.getElementById("content").style.display = "block";

    const shortUrl = `${location.origin}/${data.code}`;

    document.getElementById("s-code").textContent = data.code;
    document.getElementById("s-url").textContent = shortUrl;
    document.getElementById("s-url").href = shortUrl;
    document.getElementById("s-clicks").textContent = data.clicks;
    document.getElementById("s-last").textContent = data.last_clicked || "—";

    document.getElementById("open-btn").onclick = () =>
      window.open(shortUrl, "_blank");

    document.getElementById("copy-btn").onclick = async () => {
      await navigator.clipboard.writeText(shortUrl);
      alert("Copied: " + shortUrl);
    };
  })
  .catch((err) => {
    showError(err.message);
  });
