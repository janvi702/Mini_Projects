 <script>
    const openBtn = document.getElementById("open-btn");
    const gate = document.getElementById("gate");
    const bgMusic = document.getElementById("bg-music");

    openBtn.addEventListener("click", () => {
      gate.classList.add("hidden");
      document.body.classList.remove("not-loaded");

      bgMusic.volume = 0.5; // Optional: sets volume to 50% (range is 0.0 to 1.0)
      bgMusic.play();
    });
  </script>
