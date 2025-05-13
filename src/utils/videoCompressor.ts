import { FFmpeg } from '@ffmpeg/ffmpeg';

export const compressVideo = async (
  file: File,
  onProgress?: (progress: number) => void
): Promise<File> => {
  try {
    const ffmpeg = new FFmpeg();
    await ffmpeg.load();

    ffmpeg.on('progress', ({ ratio }) => {
      onProgress?.(Math.round(ratio * 100));
    });

    const inputName = 'input.mp4';
    const outputName = 'output.mp4';

    // Escribir archivo
    await ffmpeg.writeFile(inputName, await file.arrayBuffer());

    // Comprimir video
    await ffmpeg.exec([
      '-i', inputName,
      '-c:v', 'h264',
      '-crf', '28',
      '-preset', 'fast',
      '-c:a', 'aac',
      '-b:a', '128k',
      outputName
    ]);

    // Leer archivo comprimido
    const data = await ffmpeg.readFile(outputName);
    const uint8Array = new Uint8Array(data);
    
    return new File([uint8Array], 'compressed_' + file.name, { type: 'video/mp4' });
  } catch (error) {
    console.error('Error comprimiendo video:', error);
    throw new Error('Error al comprimir el video');
  }
};
