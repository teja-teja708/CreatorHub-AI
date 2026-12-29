
// ==========================================
// CREATORHUB AI - REAL AI CONTENT GENERATOR
// ==========================================

const toolData = {
  caption: {
    title: "Caption Writer",
    placeholder: "Describe your post, product or photo..."
  },
  script: {
    title: "Video Script Maker",
    placeholder: "Describe your video topic and audience..."
  },
  blog: {
    title: "Blog Writer",
    placeholder: "Enter your blog topic..."
  },
  hashtags: {
    title: "Smart Hashtag Ideas",
    placeholder: "Enter your niche, product or post topic..."
  },
  youtube: {
    title: "YouTube Description",
    placeholder: "Describe your YouTube video..."
  },
  ideas: {
    title: "Content Idea Generator",
    placeholder: "Enter your niche, industry or interest..."
  }
};

const toolButtons = document.querySelectorAll(".tool-option");
const toolTitle = document.getElementById("toolTitle");
const promptInput = document.getElementById("promptInput");
const resultArea = document.getElementById("resultArea");
const generateButton = document.getElementById("generateButton");
const copyButton = document.getElementById("copyButton");
const toneSelect = document.getElementById("toneSelect");
const lengthSelect = document.getElementById("lengthSelect");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

let selectedTool = "caption";
let generatedText = "";

// Mobile navigation
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
    });
  });
}

// Switch between AI tools
toolButtons.forEach(button => {
  button.addEventListener("click", () => {
    toolButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");

    selectedTool = button.dataset.tool;
    const tool = toolData[selectedTool];

    if (!tool) return;

    toolTitle.textContent = tool.title;
    promptInput.placeholder = tool.placeholder;
    promptInput.value = "";

    generatedText = "";
    copyButton.hidden = true;

    resultArea.innerHTML = `
      <div class="result-placeholder">
        <span>✧</span>
        <strong>Your creation will appear here</strong>
        <p>Enter a topic above and click generate to try AI.</p>
      </div>
    `;
  });
});

// Generate REAL AI content
generateButton.addEventListener("click", async () => {
  const topic = promptInput.value.trim();

  if (!topic) {
    promptInput.focus();
    promptInput.style.borderColor = "#ff718d";

    setTimeout(() => {
      promptInput.style.borderColor = "";
    }, 1500);

    return;
  }

  generateButton.disabled = true;
  generateButton.innerHTML = "✦ Creating your content...";

  copyButton.hidden = true;
  generatedText = "";

  resultArea.innerHTML = `
    <div class="result-placeholder">
      <span>✧</span>
      <strong>AI is creating your content...</strong>
      <p>Please wait a moment.</p>
    </div>
  `;

  try {
    const response = await fetch("/.netlify/functions/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        topic: topic,
        tool: selectedTool,
        tone: toneSelect ? toneSelect.value : "Professional",
        length: lengthSelect ? lengthSelect.value : "Medium"
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI generation failed.");
    }

    if (!data.answer) {
      throw new Error("AI did not return any content. Please try again.");
    }

    generatedText = data.answer;

    const output = document.createElement("div");
    output.className = "result-text";
    output.textContent = generatedText;

    resultArea.innerHTML = "";
    resultArea.appendChild(output);

    copyButton.hidden = false;

  } catch (error) {
    console.error("CreatorHub AI Error:", error);

    resultArea.innerHTML = `
      <div class="result-placeholder">
        <span>⚠️</span>
        <strong>Content generation failed</strong>
        <p>${escapeHTML(error.message)}</p>
        <p>Please try again.</p>
      </div>
    `;

  } finally {
    generateButton.disabled = false;
    generateButton.innerHTML = "<span>✦</span> Generate again <span>→</span>";
  }
});

// Safely display error messages
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// Copy generated content
copyButton.addEventListener("click", async () => {
  if (!generatedText) return;

  try {
    await navigator.clipboard.writeText(generatedText);
    copyButton.textContent = "✓ Copied!";
  } catch {
    const temporary = document.createElement("textarea");
    temporary.value = generatedText;
    document.body.appendChild(temporary);
    temporary.select();
    document.execCommand("copy");
    temporary.remove();

    copyButton.textContent = "✓ Copied!";
  }

  setTimeout(() => {
    copyButton.textContent = "Copy result ↗";
  }, 1800);
});

// Reveal elements as they enter the screen
const revealElements = document.querySelectorAll(
  ".feature-card, .price-card, .section-heading, .studio-panel, .stats, .cta-box"
);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach(element => {
    element.classList.add("reveal");
    observer.observe(element);
  });
}
