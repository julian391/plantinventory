function SessionManager({ onStartSession, onEndSession }) {
    try {
        const [username, setUsername] = React.useState('');
        const [userType, setUserType] = React.useState('general');
        const [error, setError] = React.useState(null);

        const userTypes = [
            { value: 'general', label: 'Usuario General' },
            { value: 'amepn', label: 'AMEPN - Asociación de Mujeres Emprendedoras de Piedras Negras' },
            { value: 'mcc', label: 'MCC - Movimiento Campesino de Cajibío' }
        ];

        const handleSubmit = async (e) => {
            e.preventDefault();
            if (!username.trim()) {
                setError('Por favor ingrese un nombre de usuario');
                return;
            }

            try {
                const sessionData = await initSession(username, userType);
                onStartSession(sessionData);
            } catch (err) {
                setError('Error al iniciar sesión: ' + err.message);
            }
        };

        const session = getActiveSession();

        if (session) {
            const getUserTypeLabel = (type) => {
                const found = userTypes.find(ut => ut.value === type);
                return found ? found.label : 'Usuario General';
            };

            return (
                <div data-name="active-session" className="bg-white shadow-sm p-4 mb-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="font-medium">Usuario: {session.username}</p>
                            <p className="text-sm text-blue-600">{getUserTypeLabel(session.userType)}</p>
                            <p className="text-sm text-gray-600">
                                Inicio: {new Date(session.startTime).toLocaleString()}
                            </p>
                        </div>
                        <button
                            onClick={onEndSession}
                            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 font-medium"
                        >
                            Terminar Sesión
                        </button>
                    </div>
                </div>
            );
        }

        return (
            <div data-name="session-form" className="p-4 max-w-md mx-auto">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="userType" className="block text-sm font-medium text-gray-700">
                            Tipo de Usuario
                        </label>
                        <select
                            id="userType"
                            value={userType}
                            onChange={(e) => setUserType(e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2"
                        >
                            {userTypes.map(type => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                            Nombre de Usuario
                        </label>
                        <input
                            type="text"
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-green-600 text-white rounded-md py-2 px-4 hover:bg-green-700"
                    >
                        Iniciar Sesión
                    </button>
                    {error && (
                        <div className="text-red-500 text-center">{error}</div>
                    )}
                </form>
            </div>
        );
    } catch (error) {
        console.error('SessionManager component error:', error);
        reportError(error);
        return null;
    }
}
