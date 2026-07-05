import { getMessages, sendMessage, searchUsers } from './api.js';
import { getCurrentUser, isAuthenticated } from './auth.js';
import { logError } from './utils.js';

let selectedUserId = null;
let selectedUserName = null;

function clearElement(element) {
    while (element.firstChild) element.removeChild(element.firstChild);
}

function createMessage(text, color = '#666') {
    const p = document.createElement('p');
    p.style.color = color;
    p.textContent = text;
    return p;
}

export async function renderDashboard(container) {
    if (!isAuthenticated()) {
        window.location.hash = '/login';
        return;
    }

    container.innerHTML = `
        <div class="dashboard">
            <div class="card">
                <h3>Hitta användare</h3>
                <div class="search-bar">
                    <input type="text" id="user-search" placeholder="Sök användare..." autocomplete="off" maxlength="30">
                    <button id="search-btn" class="btn btn-secondary">Sök</button>
                </div>
                <div id="user-results" class="user-list"></div>
            </div>

            <div class="card">
                <h3>Skicka meddelande</h3>
                <div id="selected-user-info" style="margin-bottom: 1rem; color: #666;">
                    Välj en användare för att skicka meddelande
                </div>
                <form id="send-message-form" class="send-message-form">
                    <textarea id="message-text" placeholder="Skriv ditt meddelande här..." required maxlength="500"></textarea>
                    <button type="submit" class="btn btn-primary" style="margin-top: 0.5rem;" id="send-btn" disabled>
                        Skicka
                    </button>
                </form>
            </div>

            <div class="card full-width">
                <h3>Dina meddelanden</h3>
                <div id="loading-messages" class="loading">Laddar meddelanden...</div>
                <div id="message-list" class="message-list"></div>
            </div>
        </div>
    `;

    document.getElementById('search-btn').addEventListener('click', handleUserSearch);

    let searchTimeout;
    document.getElementById('user-search').addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(handleUserSearch, 500);
    });

    document.getElementById('send-message-form').addEventListener('submit', handleSendMessage);

    await loadMessages();
}

async function handleUserSearch() {
    const searchInput = document.getElementById('user-search');
    const resultsDiv = document.getElementById('user-results');
    const searchTerm = searchInput.value.trim();

    clearElement(resultsDiv);

    if (searchTerm.length < 1 || searchTerm.length > 30) {
        resultsDiv.appendChild(createMessage('Skriv 1–30 tecken för att söka'));
        return;
    }

    const loading = document.createElement('div');
    loading.className = 'loading';
    loading.style.padding = '1rem';
    loading.textContent = 'Söker...';
    resultsDiv.appendChild(loading);

    try {
        const response = await searchUsers(searchTerm);
        clearElement(resultsDiv);

        if (response.users && response.users.length > 0) {
            response.users.forEach(user => {
                const item = document.createElement('div');
                item.className = 'user-item';

                const name = document.createElement('span');
                name.textContent = user.username;

                const button = document.createElement('button');
                button.className = 'btn btn-secondary';
                button.textContent = 'Välj';
                button.addEventListener('click', () => selectUser(user.id, user.username));

                item.appendChild(name);
                item.appendChild(button);
                resultsDiv.appendChild(item);
            });
        } else {
            resultsDiv.appendChild(createMessage('Inga användare hittades'));
        }
    } catch (error) {
        clearElement(resultsDiv);
        resultsDiv.appendChild(createMessage('Sökning misslyckades. Försök igen.', '#e74c3c'));
        logError('User Search', error);
    }
}

function selectUser(userId, username) {
    selectedUserId = userId;
    selectedUserName = username;

    const infoDiv = document.getElementById('selected-user-info');
    const sendBtn = document.getElementById('send-btn');

    clearElement(infoDiv);
    infoDiv.appendChild(document.createTextNode('Skickar till: '));

    const strong = document.createElement('strong');
    strong.textContent = username;
    infoDiv.appendChild(strong);

    sendBtn.disabled = false;
    document.getElementById('message-text').focus();
}

async function handleSendMessage(event) {
    event.preventDefault();

    const messageInput = document.getElementById('message-text');
    const sendBtn = document.getElementById('send-btn');
    const currentUser = getCurrentUser();

    if (!selectedUserId) {
        alert('Vänligen välj en mottagare först.');
        return;
    }

    const messageText = messageInput.value.trim();

    if (messageText.length < 1 || messageText.length > 500) {
        alert('Meddelandet måste vara mellan 1 och 500 tecken.');
        return;
    }

    sendBtn.disabled = true;
    sendBtn.textContent = 'Skickar...';

    try {
        const response = await sendMessage(currentUser.id, selectedUserId, messageText);

        if (response.status === 'SUCCESS') {
            messageInput.value = '';
            await loadMessages();
        } else {
            alert('Meddelandet kunde inte skickas.');
        }
    } catch (error) {
        alert('Ett fel uppstod vid skickandet av meddelandet.');
        logError('Send Message', error);
    } finally {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Skicka';
    }
}

async function loadMessages() {
    const loadingDiv = document.getElementById('loading-messages');
    const messageListDiv = document.getElementById('message-list');
    const currentUser = getCurrentUser();

    try {
        const response = await getMessages();

        loadingDiv.style.display = 'none';
        clearElement(messageListDiv);

        if (!response.messages || response.messages.length === 0) {
            const empty = createMessage('Inga meddelanden än.');
            empty.style.textAlign = 'center';
            empty.style.padding = '1rem';
            messageListDiv.appendChild(empty);
            return;
        }

        response.messages.reverse().forEach(msg => {
            const isOwnMessage = msg.from === currentUser.id;
            const senderName = isOwnMessage ? 'Du' : msg.fromUsername;

            const item = document.createElement('div');
            item.className = 'message-item';

            if (isOwnMessage) {
                item.style.borderLeftColor = '#2ecc71';
            }

            const sender = document.createElement('div');
            sender.className = 'sender';
            sender.textContent = `${senderName} ${isOwnMessage ? '(du)' : ''}`;

            const text = document.createElement('div');
            text.className = 'text';
            text.textContent = msg.message;

            item.appendChild(sender);
            item.appendChild(text);
            messageListDiv.appendChild(item);
        });

    } catch (error) {
        loadingDiv.style.display = 'none';
        clearElement(messageListDiv);
        const errorMsg = createMessage('Kunde inte ladda meddelanden.', '#e74c3c');
        errorMsg.style.textAlign = 'center';
        messageListDiv.appendChild(errorMsg);
        logError('Load Messages', error);
    }
}