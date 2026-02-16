const API_URL = "http://127.0.0.1:8000/chat";
const STORAGE_KEY = "scribe_chat_history";

const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const messagesContainer = document.getElementById("messages");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChatBtn");
const contentType = document.getElementById("contentType");
const tone = document.getElementById("tone");
const chatHistory = document.getElementById("chatHistory");

const sidebarToggle = document.getElementById("sidebarToggle");
const appContainer = document.querySelector(".app-container");

let conversations = loadConversations();
let activeConversationId = null;

const welcomeHTML = `
    <div class="welcome-message">
        <div class="welcome-icon">✦</div>
        <h1>What would you like to write?</h1>
        <p>Create content, improve a draft, or turn your ideas into clear, engaging writing.</p>
        <div class="suggestions">
            <button class="suggestion" data-type="Blog post" type="button">Write a blog post</button>
            <button class="suggestion" data-type="Professional email" type="button">Draft an email</button>
            <button class="suggestion" data-type="Social media caption" type="button">Create a caption</button>
            <button class="suggestion" data-type="Product description" type="button">Describe a product</button>
        </div>
    </div>
`;

function loadConversations() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function saveConversations() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
}

function createConversation() {
    const conversation = {
        id: crypto.randomUUID(),
        title: "New conversation",
        messages: []
    };

    conversations.unshift(conversation);
    activeConversationId = conversation.id;
    saveConversations();
    renderHistory();

    return conversation;
}

function getActiveConversation() {
    return conversations.find(item => item.id === activeConversationId);
}

function renderHistory() {
    chatHistory.innerHTML = "";

    if (conversations.length === 0) {
        chatHistory.innerHTML = `
            <p class="history-empty">Your conversations will appear here.</p>
        `;
        return;
    }

    conversations.forEach(conversation => {
        const button = document.createElement("button");
        button.className = "history-item";
        button.textContent = conversation.title;
        button.title = conversation.title;
        button.type = "button";

        if (conversation.id === activeConversationId) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            openConversation(conversation.id);
        });

        chatHistory.appendChild(button);
    });
}

function renderMessages(conversation) {
    messagesContainer.innerHTML = "";

    if (!conversation || conversation.messages.length === 0) {
        messagesContainer.innerHTML = welcomeHTML;
        return;
    }

    conversation.messages.forEach(message => {
        addMessage(message.text, message.sender, false);
    });
}

function openConversation(id) {
    activeConversationId = id;

    const conversation = getActiveConversation();

    renderMessages(conversation);
    renderHistory();
}

function addMessage(text, sender, save = true) {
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

    if (save) {
        const conversation = getActiveConversation();

        if (conversation) {
            conversation.messages.push({ text, sender });

            if (conversation.title === "New conversation" && sender === "user") {
                conversation.title = text.split("\n")[0].slice(0, 42);
            }

            saveConversations();
            renderHistory();
        }
    }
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
    document.getElementById("typingIndicator")?.remove();
}


async function sendMessage(userPrompt) {
    const prompt = userPrompt.trim();

    if (!prompt) return;

    if (!activeConversationId) {
        createConversation();
    }

    const question = [
        `Content type: ${contentType.value}`,
        `Tone: ${tone.value}`,
        `Writing request: ${prompt}`,
        "Please create the requested content. Return the content directly, without explaining your process."
    ].join("\n");

    addMessage(
        `${contentType.value} · ${tone.value}\n\n${prompt}`,
        "user"
    );

    // Get previous messages, excluding the current message.
    const conversation = getActiveConversation();

    const history = conversation.messages
        .slice(0, -1)
        .map(message => ({
            role: message.sender,
            content: message.text
        }));

    messageInput.value = "";
    sendBtn.disabled = true;
    showTyping();

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                question,
                history
            })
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


chatForm.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(messageInput.value);
});

messagesContainer.addEventListener("click", event => {
    const button = event.target.closest(".suggestion");

    if (!button) return;

    contentType.value = button.dataset.type;
    messageInput.placeholder = `Describe the ${button.dataset.type.toLowerCase()} you want...`;
    messageInput.focus();
});

newChatBtn.addEventListener("click", () => {
    activeConversationId = null;

    messagesContainer.innerHTML = welcomeHTML;
    messageInput.value = "";
    contentType.value = "General writing";
    tone.value = "Natural";
    messageInput.placeholder = "Describe what you want to write...";

    renderHistory();
    messageInput.focus();
});

sidebarToggle.addEventListener("click", () => {
    const isCollapsed = appContainer.classList.toggle("sidebar-collapsed");

    sidebarToggle.setAttribute("aria-expanded", String(!isCollapsed));
    sidebarToggle.setAttribute(
        "aria-label",
        isCollapsed ? "Expand sidebar" : "Collapse sidebar"
    );
    sidebarToggle.title = isCollapsed ? "Expand sidebar" : "Collapse sidebar";
});

// Load saved conversations when Scribe opens.
if (conversations.length > 0) {
    openConversation(conversations[0].id);
} else {
    renderHistory();
}