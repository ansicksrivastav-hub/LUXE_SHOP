import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export const useSocket = (eventName, callback) => {
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    socketRef.current = io('http://localhost:5002', {
      withCredentials: true
    });

    if (eventName && callback) {
      socketRef.current.on(eventName, callback);
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [eventName, callback]);

  const emit = (event, data) => {
    if (socketRef.current) {
      socketRef.current.emit(event, data);
    }
  };

  return { emit };
};
export default useSocket;
