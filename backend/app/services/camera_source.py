from abc import ABC, abstractmethod
import time
from typing import Dict, Any, Optional

class CameraSource(ABC):
    """
    Abstraction layer for camera feeds.
    Provides clean separation between CCTV stream acquisition and downstream processing.
    """
    @abstractmethod
    def get_frame(self) -> Dict[str, Any]:
        """Returns frame metadata / image data payload."""
        pass

    @abstractmethod
    def is_connected(self) -> bool:
        """Returns feed status."""
        pass


class SampleVideoSource(CameraSource):
    """
    MVP implementation using simulated / sample video stream metadata.
    """
    def __init__(self, camera_id: str, location: str, video_url: Optional[str] = None):
        self.camera_id = camera_id
        self.location = location
        self.video_url = video_url or f"/static/videos/{camera_id.lower()}.mp4"
        self._connected = True

    def get_frame(self) -> Dict[str, Any]:
        return {
            "camera_id": self.camera_id,
            "location": self.location,
            "timestamp": time.time(),
            "source_type": "simulated_file",
            "stream_url": self.video_url,
            "width": 1280,
            "height": 720,
            "fps": 30
        }

    def is_connected(self) -> bool:
        return self._connected


class RTSPCameraSource(CameraSource):
    """
    Production implementation placeholder for IP CCTV streams.
    Connects to real municipal RTSP camera streams (e.g., rtsp://admin:pass@ip:554/live).
    """
    def __init__(self, rtsp_url: str, camera_id: str, location: str):
        self.rtsp_url = rtsp_url
        self.camera_id = camera_id
        self.location = location
        self._connected = False

    def get_frame(self) -> Dict[str, Any]:
        # Ready for OpenCV cv2.VideoCapture(self.rtsp_url) implementation
        return {
            "camera_id": self.camera_id,
            "location": self.location,
            "timestamp": time.time(),
            "source_type": "rtsp_stream",
            "rtsp_url": self.rtsp_url,
            "width": 1920,
            "height": 1080,
            "fps": 25
        }

    def is_connected(self) -> bool:
        return self._connected
