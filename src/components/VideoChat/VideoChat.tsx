import React, { useEffect, useState, useRef } from 'react';
import AgoraRTC, { IAgoraRTCClient, IAgoraRTCRemoteUser } from 'agora-rtc-sdk-ng';
import { Video, Mic, MicOff, VideoOff, Phone, MessageCircle, Users, Music } from 'lucide-react';
import { startVideoSession } from '../../services/api';

interface VideoChatProps {
  channel: string;
  token: string;
  uid: number;
}

const VideoChatComponent: React.FC<VideoChatProps> = ({ channel, token, uid }) => {
  const [client] = useState(() => AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' }));
  const [localAudioTrack, setLocalAudioTrack] = useState<any>(null);
  const [localVideoTrack, setLocalVideoTrack] = useState<any>(null);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const videoContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initAgora = async () => {
      // Unirse al canal
      await client.join('TU_AGORA_APP_ID', channel, token, uid);

      // Crear y publicar pistas locales
      const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
      const videoTrack = await AgoraRTC.createCameraVideoTrack();
      setLocalAudioTrack(audioTrack);
      setLocalVideoTrack(videoTrack);
      await client.publish([audioTrack, videoTrack]);

      // Reproducir video local
      if (videoContainerRef.current) {
        videoTrack.play(videoContainerRef.current);
      }

      // Manejar usuarios remotos
      client.on('user-published', async (user: IAgoraRTCRemoteUser, mediaType: 'audio' | 'video') => {
        await client.subscribe(user, mediaType);
        if (mediaType === 'video' && videoContainerRef.current) {
          user.videoTrack?.play(videoContainerRef.current);
        }
        if (mediaType === 'audio') {
          user.audioTrack?.play();
        }
      });
    };

    initAgora();

    return () => {
      localAudioTrack?.close();
      localVideoTrack?.close();
      client.leave();
    };
  }, [client, channel, token, uid]);

  const toggleAudio = () => {
    if (localAudioTrack) {
      localAudioTrack.setEnabled(!isAudioMuted);
      setIsAudioMuted(!isAudioMuted);
    }
  };

  const toggleVideo = () => {
    if (localVideoTrack) {
      localVideoTrack.setEnabled(!isVideoMuted);
      setIsVideoMuted(!isVideoMuted);
    }
  };

  const endCall = () => {
    localAudioTrack?.close();
    localVideoTrack?.close();
    client.leave();
  };

  return (
    <div className="relative aspect-video bg-gray-900 rounded-2xl overflow-hidden">
      <div ref={videoContainerRef} className="absolute inset-0" />
      <div className="absolute bottom-0 inset-x-0 p-4 flex justify-center gap-2 bg-gradient-to-t from-black/50 to-transparent">
        <button onClick={toggleAudio} className="p-3 rounded-full bg-gray-800 text-white hover:bg-gray-700">
          {isAudioMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
        <button onClick={toggleVideo} className="p-3 rounded-full bg-gray-800 text-white hover:bg-gray-700">
          {isVideoMuted ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
        </button>
        <button onClick={endCall} className="p-3 rounded-full bg-red-600 text-white hover:bg-red-700">
          <Phone className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default VideoChatComponent;