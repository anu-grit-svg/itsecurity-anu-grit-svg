import { getApiUrl } from './utils.js';

const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

export function setAuthToken(token) {
    sessionStorage.setItem('authToken', token);
    sessionStorage.setItem('loginTime', Date.now().toString());
}

export function getAuthToken() {
    const loginTime = sessionStorage.getItem('loginTime');

    if (loginTime && Date.now() - Number(loginTime) > SESSION_TIMEOUT) {
        removeAuthToken();
        window.location.hash = '/login';
        return null;
    }

    return sessionStorage.getItem('authToken');
}

export function removeAuthToken() {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('loginTime');
}

export function setCurrentUser(user) {
    sessionStorage.setItem('currentUser', JSON.stringify(user));
}

export function getCurrentUser() {
    const userStr = sessionStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

export function isAuthenticated() {
    return getAuthToken() !== null;
}

export function initNavigation() {
    const navMenu = document.getElementById('nav-menu');
    const currentUser = getCurrentUser();
    const token = getAuthToken();

    navMenu.replaceChildren();

    if (token) {
        const welcome = document.createElement('span');
        welcome.textContent = `Välkommen, ${currentUser?.username || 'Användare'}!`;

        const dashboard = document.createElement('a');
        dashboard.href = '#/dashboard';
        dashboard.textContent = 'Dashboard';

        const logoutButton = document.createElement('button');
        logoutButton.id = 'logout-btn';
        logoutButton.textContent = 'Logga ut';
        logoutButton.addEventListener('click', handleLogout);

        navMenu.append(welcome, dashboard, logoutButton);
    } else {
        const login = document.createElement('a');
        login.href = '#/login';
        login.textContent = 'Logga in';

        const register = document.createElement('a');
        register.href = '#/register';
        register.textContent = 'Registrera';

        navMenu.append(login, register);
    }
}

export async function handleLogout() {
    removeAuthToken();
    window.location.hash = '/login';
}