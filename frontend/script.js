
const API_URL = "http://127.0.0.1:8000/chat";

const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const messagesContainer = document.getElementById("messages");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChatBtn");

// Display a message in the chat interface.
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

    // textContent prevents AI output from being treated as HTML.
    content.textContent = text;

    message.appendChild(content);
    messagesContainer.appendChild(message);

    messagesContainer.scrollTop =
        messagesContainer.scrollHeight;
}

// Display the loading indicator.
function showTyping() {
    const typing = document.createElement("div");

    typing.id = "typingIndicator";
    typing.className = "typing";
    typing.textContent = "Assistant is thinking...";

    messagesContainer.appendChild(typing);

    messagesContainer.scrollTop =
        messagesContainer.scrollHeight;
}

// Remove the loading indicator.
function removeTyping() {
    const typing = document.getElementById(
        "typingIndicator"
    );

    if (typing) {
        typing.remove();
    }
}

// Send the customer's question to FastAPI.
async function sendMessage(question) {
    if (!question.trim()) return;

    // Display the customer's message.
    addMessage(question, "user");

    messageInput.value = "";
    sendBtn.disabled = true;
    showTyping();

    try {
        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                question: question
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "The server returned an error."
            );
        }

        if (!data.answer) {
            throw new Error("The assistant returned no answer.");
        }

        removeTyping();

        addMessage(data.answer, "assistant");

    } catch (error) {
        removeTyping();

        console.error("Chat error:", error);

        addMessage(
            "Sorry, I couldn't connect to customer support. Please try again.",
            "assistant"
        );

    } finally {
        sendBtn.disabled = false;
        messageInput.focus();
    }
}

// Handle form submission.
chatForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const question = messageInput.value.trim();

    sendMessage(question);
});

// Handle suggested questions.
document.querySelectorAll(".suggestion").forEach(button => {
    button.addEventListener("click", () => {
        const question = button.dataset.question;

        sendMessage(question);
    });
});

// Start a new visual conversation.
newChatBtn.addEventListener("click", () => {
    messagesContainer.innerHTML = `
        <div class="welcome-message">
            <div class="welcome-icon">✦</div>

            <h1>How can we help you today?</h1>

            <p>
                Ask me about your orders, delivery,
                refunds, or payment information.
            </p>

            <div class="suggestions">
                <button class="suggestion"
                    data-question="Where is my order 1005?">
                    Track my order
                </button>

                <button class="suggestion"
                    data-question="What is your refund policy?">
                    Refund policy
                </button>

                <button class="suggestion"
                    data-question="What payment methods do you accept?">
                    Payment methods
                </button>
            </div>
        </div>
    `;

    // Reattach suggestion click handlers.
    messagesContainer.querySelectorAll(".suggestion")
        .forEach(button => {
            button.addEventListener("click", () => {
                sendMessage(button.dataset.question);
            });
        });

    messageInput.focus();
});