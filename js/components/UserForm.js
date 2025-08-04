function UserForm({ onUserSubmit }) {
    try {
        const [username, setUsername] = React.useState('');

        const handleSubmit = (e) => {
            e.preventDefault();
            if (username.trim()) {
                onUserSubmit(username);
            }
        };

        return (
            <div data-name="user-form" className="p-4 max-w-md mx-auto">
                <form onSubmit={handleSubmit} className="space-y-4">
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
                        Comenzar
                    </button>
                </form>
            </div>
        );
    } catch (error) {
        console.error('UserForm component error:', error);
        reportError(error);
        return null;
    }
}
