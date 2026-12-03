import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Webcam from "react-webcam";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const videoConstraints = {
  width: 640,
  height: 480,
  facingMode: "environment",
};

function NewReportPage({ addReport }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Fault");
  const [description, setDescription] = useState("");
  const [titleError, setTitleError] = useState("");
  const [status, setStatus] = useState("");
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);
  const [photo, setPhoto] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const webcamRef = useRef(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    setPhoto(imageSrc);
    setShowCamera(false);
  }, [webcamRef]);

  const geoFindMe = () => {
    if (!navigator.geolocation) {
      setStatus("Geolocation is not supported by your browser");
    } else {
      setStatus("Locating...");
      navigator.geolocation.getCurrentPosition(success, error, {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      });
    }
  };

  const success = (position) => {
    setLat(position.coords.latitude);
    setLng(position.coords.longitude);
    setStatus("Location added.");
  };

  const error = (err) => {
    if (err.code === 1) {
      setStatus("Location permission denied. Please allow location for this site.");
    } else if (err.code === 2) {
      setStatus("Location unavailable. Try again near a window or outdoors.");
    } else {
      setStatus("Location request timed out. Please try again.");
    }
  };

  function openCamera() {
    setCameraError("");
    setShowCamera(true);
  }

  function handleCameraError() {
    setShowCamera(false);
    setCameraError("Could not use the camera. Please allow access.");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (title.trim() === "") {
      setTitleError("Please enter a title.");
      return;
    }

    addReport({
      id: Date.now(),
      title: title,
      category: category,
      description: description,
      lat: lat,
      lng: lng,
      photo: photo,
      date: new Date().toLocaleDateString("en-GB"),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-bold">New report</h2>

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {titleError && <p className="text-red-600">{titleError}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full border bg-white p-2"
        >
          <option>Fault</option>
          <option>Wildlife</option>
          <option>Maintenance</option>
          <option>Fly-tipping</option>
          <option>Other</option>
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Button type="button" variant="outline" onClick={geoFindMe}>
          Use my location
        </Button>
        <p className="text-sm">{status}</p>
        {lat !== null && lng !== null && (
          <p className="text-sm text-green-800">
            Saved: {lat.toFixed(5)}, {lng.toFixed(5)}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Button type="button" variant="outline" onClick={openCamera}>
          Open camera
        </Button>

        {cameraError && <p className="text-sm text-red-600">{cameraError}</p>}

        {showCamera && (
          <div className="space-y-2">
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={videoConstraints}
              onUserMediaError={handleCameraError}
              className="w-full"
            />
            <Button type="button" onClick={capture}>
              Take photo
            </Button>
          </div>
        )}

        {photo && <img src={photo} alt="Captured" className="w-full" />}
      </div>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          Save report
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => navigate("/")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default NewReportPage;