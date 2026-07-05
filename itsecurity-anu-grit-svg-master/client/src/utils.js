//export const API_BASE_URL = 'https://localhost:8443';
export const API_BASE_URL = 'http://localhost:8080';

export function getApiUrl() {
    return API_BASE_URL;
}

export function sanitizeHtml(input) {
    return input;
}

export function logError(context, error) {
    console.error(`[${context}]`, error);
}

export function setupSecurityHeaders() {

}