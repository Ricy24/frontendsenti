import React, { useEffect, useState } from 'react';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { Video, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react';

interface VideoCallProps {
  channelName: string;
  token: string;
  onEnd: () => void;
}

const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

const VideoCall: React.FC<VideoCallProps> = ({ channelName, token, onEnd }) => {
  const [localVideoTrack, setLocalVideoTrack] = useState<any>(null);
  const [localAudioTrack, setLocalAudioTrack] = useState<any>(null);
  const [remoteUsers, setRemoteUsers] = useState<any[]>([]);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);

  useEffect(() => {
    const init = async () => {
      await client.join(
        'YOUR_AGORA_APP_ID', // Reemplaza con tu App ID de Agora
        channelName,
        token,
        null
      );

      const tracks = await AgoraRTC.createMicrophoneAndCameraTracks();
      setLocalAudioTrack(tracks[0]);
      setLocalVideoTrack(tracks[1]);
      await client.publish(tracks);

      client.on('user-published', async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        if (mediaType === 'video') {
          setRemoteUsers(prev => [...prev, user]);
        }
      });

      client.on('user-unpublished', (user) => {
        setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
      });
    };

    init();

    return () => {
      client.leave();
      localVideoTrack?.close();
      localAudioTrack?.close();
    };
  }, [channelName, token]);

  const toggleVideo = async () => {
    if (localVideoTrack) {
      if (isVideoEnabled) {
        await localVideoTrack.setEnabled(false);
      } else {
        await localVideoTrack.setEnabled(true);
      }
      setIsVideoEnabled(!isVideoEnabled);
    }
  };

  const toggleAudio = async () => {
    if (localAudioTrack) {
      if (isAudioEnabled) {
        await localAudioTrack.setEnabled(false);
      } else {
        await localAudioTrack.setEnabled(true);
      }
      setIsAudioEnabled(!isAudioEnabled);
    }
  };

  return (
    <div className="h-screen bg-gray-900 p-4">
      <div className="relative h-full rounded-xl overflow-hidden">
        {/* Video local */}
        <div className="absolute top-4 right-4 w-1/4 aspect-video rounded-lg overflow-hidden z-10">
          <div id="local-player" className="h-full bg-gray-800" />
        </div>

        {/* Video remoto */}
        <div className="h-full">
          <div id="remote-player" className="h-full bg-gray-800" />
        </div>

        {/* Controles */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-4 p-4 bg-gray-800/80 rounded-full">
          <button
            onClick={toggleAudio}
            className={`p-4 rounded-full ${
              isAudioEnabled ? 'bg-gray-700' : 'bg-red-500'
            }`}
          >
            {isAudioEnabled ? <Mic /> : <MicOff />}
          </button>
          <button
            onClick={toggleVideo}
            className={`p-4 rounded-full ${
              isVideoEnabled ? 'bg-gray-700' : 'bg-red-500'
            }`}
          >
            {isVideoEnabled ? <Video /> : <VideoOff />}
          </button>
          <button
            onClick={onEnd}
            className="p-4 rounded-full bg-red-500"
          >
            <PhoneOff />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCall;
