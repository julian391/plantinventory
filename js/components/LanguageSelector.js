function LanguageSelector({ currentLang, onChange }) {
    const langs = [
        { code: "es", label: "Español" },
        { code: "en", label: "English" },
        { code: "id", label: "Bahasa" },
        { code: "hi", label: "हिन्दी" },
        { code: "no", label: "Norsk" }
    ];
    return (
        <select value={currentLang} onChange={e => onChange(e.target.value)}>
            {langs.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>
    );
}