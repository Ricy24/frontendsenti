const API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY;
const VOICE_ID = 'EXAVITQu4vr4xnSDxMaL';

export const generateSpeech = async (text: string): Promise<ArrayBuffer> => {
  try {
    console.log('Generando voz para:', text);
    
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': API_KEY
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.75,
            similarity_boost: 0.75,
            style: 0.5,
            speaking_rate: 0.85 // Velocidad más lenta para meditación
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Error: ${response.status} - ${response.statusText}`);
    }

    const audioBuffer = await response.arrayBuffer();
    console.log('Audio generado correctamente');
    return audioBuffer;
  } catch (error) {
    console.error('Error en generateSpeech:', error);
    throw error;
  }
};

export const playAudioBuffer = async (audioBuffer: ArrayBuffer): Promise<void> => {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const audioSource = audioContext.createBufferSource();
    
    const decodedBuffer = await audioContext.decodeAudioData(audioBuffer);
    audioSource.buffer = decodedBuffer;
    audioSource.connect(audioContext.destination);
    
    return new Promise((resolve) => {
      audioSource.onended = () => {
        audioContext.close();
        resolve();
      };
      audioSource.start(0);
    });
  } catch (error) {
    console.error('Error reproduciendo audio:', error);
    throw error;
  }
};
