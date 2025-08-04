function Camera({ onCapture }) {
    try {
        const videoRef = React.useRef(null);
        const [stream, setStream] = React.useState(null);
        const [error, setError] = React.useState(null);

        React.useEffect(() => {
            startCamera();
            return () => {
                if (stream) {
                    stream.getTracks().forEach(track => track.stop());
                }
            };
        }, []);

        const startCamera = async () => {
            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'environment' }
                });
                setStream(mediaStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }
            } catch (err) {
                setError('Error al acceder a la cámara');
                console.error('Error accessing camera:', err);
            }
        };

        const capturePhoto = () => {
            try {
                const video = videoRef.current;
                const canvas = document.createElement('canvas');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                canvas.getContext('2d').drawImage(video, 0, 0);
                const dataUrl = canvas.toDataURL('image/jpeg');
                onCapture(dataUrl);
            } catch (err) {
                setError('Error al capturar la foto');
                console.error('Error capturing photo:', err);
            }
        };

        if (error) {
            return <div className="text-red-500 text-center p-4">{error}</div>;
        }

        return (
            <div data-name="camera-container" className="camera-container">
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="camera-preview"
                />
                <button
                    onClick={capturePhoto}
                    className="capture-button"
                >
                    <i className="fas fa-camera text-white text-2xl"></i>
                </button>
            </div>
        );
    } catch (error) {
        console.error('Camera component error:', error);
        reportError(error);
        return null;
    }
}
