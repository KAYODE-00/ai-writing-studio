const API_URL = "http://127.0.0.1:8000/chat";

const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const messagesContainer = document.getElementById("messages");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChatBtn");
const contentType = document.getElementById("contentType");
const tone = document.getElementById("tone");

const welcomeHTML = `
    <div class="welcome-message">
        <div class="welcome-icon">✦</div>
        <h1>What would you like to write?</h1>
        <p>
            Create content, improve a draft, or turn your ideas
            into clear, engaging writing.
        </p>
        <div class="suggestions">
            <button class="suggestion" data-type="Blog post">Write a blog post</button>
            <button class="suggestion" data-type="Professional email">Draft an email</button>
            <button class="suggestion" data-type="Social media caption">Create a caption</button>
            <button class="suggestion" data-type="Product description">Describe a product</button>
        </div>
    </div>
`;

function addMessage(text, sender) {
    const message = document.createElement("div");
    message.className = `message ${sender}`;

    if (sender === "assistant") {
        const avatar = document.createElement("div");
        avatar.className = "message-avatar";
        avatar.textContent = "✦";
        message.appendChild(avatar);
    }

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = text;

    message.appendChild(content);
    messagesContainer.appendChild(message);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function showTyping() {
    const typing = document.createElement("div");
    typing.id = "typingIndicator";
    typing.className = "typing";
    typing.textContent = "Scribe is writing...";

    messagesContainer.appendChild(typing);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function removeTyping() {
    const typing = document.getElementById("typingIndicator");
    if (typing) typing.remove();
}

async function sendMessage(userPrompt) {
    const prompt = userPrompt.trim();
    if (!prompt) return;

    const selectedType = contentType.value;
    const selectedTone = tone.value;

    const question = [
        `Content type: ${selectedType}`,
        `Tone: ${selectedTone}`,
        `Writing request: ${prompt}`,
        "Please create the requested content. Return the content directly, without explaining your process."
    ].join("\n");

    addMessage(`${selectedType} · ${selectedTone}\n\n${prompt}`, "user");

    messageInput.value = "";
    sendBtn.disabled = true;
    showTyping();

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ question })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "The server returned an error.");
        }

        if (!data.answer) {
            throw new Error("The assistant returned no answer.");
        }

        removeTyping();
        addMessage(data.answer, "assistant");
    } catch (error) {
        removeTyping();
        console.error("Scribe request error:", error);

        addMessage(
            "Sorry, Scribe couldn't complete that request. Check that the backend is running, then try again.",
            "assistant"
        );
    } finally {
        sendBtn.disabled = false;
        messageInput.focus();
    }
}

chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(messageInput.value);
});

messagesContainer.addEventListener("click", (event) => {
    const button = event.target.closest(".suggestion");
    if (!button) return;

    contentType.value = button.dataset.type;
    messageInput.focus();
    messageInput.placeholder = `Describe the ${button.dataset.type.toLowerCase()} you want...`;
});

newChatBtn.addEventListener("click", () => {
    messagesContainer.innerHTML = welcomeHTML;
    messageInput.value = "";
    contentType.value = "General writing";
    tone.value = "Natural";
    messageInput.placeholder = "Describe what you want to write...";
    messageInput.focus();
});