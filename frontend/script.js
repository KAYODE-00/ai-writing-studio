
const API_URL = "/chat";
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
        chatHistory.innerHTML =
            '<p class="history-empty">Your conversations will appear here.</p>';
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

    conversation.messages.forEach((message, index) => {
        addMessage(
            message.text,
            message.sender,
            false,
            index
        );
    });
}

function openConversation(id) {
    activeConversationId = id;

    const conversation = getActiveConversation();

    renderMessages(conversation);
    renderHistory();
}

function addMessage(text, sender, save = true, messageIndex = null) {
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

    if (sender === "assistant") {
        const toolbar = document.createElement("div");
        toolbar.className = "message-tools";

        const actions = [
            ["Copy", "copy"],
            ["Download", "download"],
            ["Regenerate", "regenerate"],
            ["Improve", "improve"]
        ];

        actions.forEach(([label, action]) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "message-tool";
            button.textContent = label;
            button.dataset.action = action;

            if (messageIndex !== null) {
                button.dataset.messageIndex = messageIndex;
            }

            toolbar.appendChild(button);
        });

        message.appendChild(toolbar);
    }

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

async function callScribe(question, history = []) {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "The server returned an error.");
    }

    if (!data.answer) {
        throw new Error("The assistant returned no answer.");
    }

    return data.answer;
}

async function sendMessage(userPrompt) {
    const prompt = userPrompt.trim();

    if (!prompt || sendBtn.disabled) return;

    if (!activeConversationId) {
        createConversation();
    }

    const question = [
        `Content type: ${contentType.value}`,
        `Tone: ${tone.value}`,
        `Writing request: ${prompt}`,
        "Please create the requested content. Return the content directly, without explaining your process."
    ].join("\n");

    addMessage(`${contentType.value} · ${tone.value}\n\n${prompt}`, "user");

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
        const answer = await callScribe(question, history);
        removeTyping();
        addMessage(answer, "assistant");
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

async function handleMessageTool(action, index) {
    const conversation = getActiveConversation();

    if (!conversation) return;

    const assistantMessage = conversation.messages[index];

    if (!assistantMessage || assistantMessage.sender !== "assistant") return;

    if (action === "copy") {
        await navigator.clipboard.writeText(assistantMessage.text);
        return;
    }

    if (action === "download") {
        const blob = new Blob([assistantMessage.text], {
            type: "text/plain;charset=utf-8"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "scribe-content.txt";
        link.click();

        URL.revokeObjectURL(url);
        return;
    }

    if (sendBtn.disabled) return;

    const previousUserIndex = index - 1;

    if (
        previousUserIndex < 0 ||
        conversation.messages[previousUserIndex].sender !== "user"
    ) {
        alert("The original writing request could not be found.");
        return;
    }

    const previousUserMessage = conversation.messages[previousUserIndex];

    let question;
    let history;

    if (action === "regenerate") {
        question = `Create a fresh alternative response to this request:\n${previousUserMessage.text}`;

        history = conversation.messages
            .slice(0, previousUserIndex)
            .map(message => ({
                role: message.sender,
                content: message.text
            }));
    } else if (action === "improve") {
        question = `Improve the grammar, clarity, flow, and readability of this content while preserving its original meaning:\n\n${assistantMessage.text}`;

        history = [];
    } else {
        return;
    }

    sendBtn.disabled = true;
    showTyping();

    try {
        const answer = await callScribe(question, history);
        removeTyping();

        addMessage(answer, "assistant");
    } catch (error) {
        removeTyping();
        console.error("Writing tool error:", error);
        alert("Scribe couldn't complete that action. Please try again.");
    } finally {
        sendBtn.disabled = false;
    }
}

chatForm.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(messageInput.value);
});

messagesContainer.addEventListener("click", event => {
    const suggestion = event.target.closest(".suggestion");

    if (suggestion) {
        contentType.value = suggestion.dataset.type;
        messageInput.placeholder =
            `Describe the ${suggestion.dataset.type.toLowerCase()} you want...`;
        messageInput.focus();
        return;
    }

    const toolButton = event.target.closest(".message-tool");

    if (toolButton) {
        handleMessageTool(
            toolButton.dataset.action,
            Number(toolButton.dataset.messageIndex)
        );
    }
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

if (conversations.length > 0) {
    openConversation(conversations[0].id);
} else {
    renderHistory();
}
