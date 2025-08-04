import messages from '../i18n/messages.json';

export function t(key, lang = null) {
    const language = lang || (navigator.language || "en").split('-')[0];
    return (messages[language] && messages[language][key]) || messages["en"][key] || key;
}