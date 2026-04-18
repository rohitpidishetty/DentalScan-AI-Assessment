"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { Camera, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { FaceDetection } from "@mediapipe/face_detection";
import {v4 as uuid} from "uuid";
import  Notify from "./Notify";
import MessageSidebar from './MessageSidebar.jsx';


/**
 * CHALLENGE: SCAN ENHANCEMENT
 * 
 * Your goal is to improve the User Experience of the Scanning Flow.
 * 1. Implement a Visual Guidance Overlay (e.g., a circle or mouth outline) on the video feed.
 * 2. Add real-time feedback to the user (e.g., "Face not centered", "Move closer").
 * 3. Ensure the UI feels premium and responsive.
 */


export default function ScanningFlow() {
  const [_, setCamReady] = useState(false);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [notification, setNotification]= useState<boolean>(false);
  const [notificationMessage, setNotificationMessage] = useState<string>(null);
  const [images, setImage] = useState<boolean>(false);
  const [isStable, setIsStable] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("Getting things ready !");
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [submittable, setSubmittable] = useState(true);
  const [clicked,setClicked] = useState(false);

  const VIEWS = [
    { label: "Front View", instruction: "Smile and look straight at the camera." },
    { label: "Left View", instruction: "Turn your head to the left." },
    { label: "Right View", instruction: "Turn your head to the right." },
    { label: "Upper Teeth", instruction: "Tilt your head back and open wide." },
    { label: "Lower Teeth", instruction: "Tilt your head down and open wide." },
  ];

  useEffect(() => {
    let faceDetection: FaceDetection;
    let requestRef: number;

    (async function() {
      faceDetection = new FaceDetection({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`,
      });

      faceDetection.setOptions({
        model: 'short',
        minDetectionConfidence: 0.5, 
      });

      faceDetection.onResults((results) => {
        if (results.detections && results.detections.length > 0) {
          const face = results.detections[0].boundingBox;
          
          const isCenteredX = face.xCenter > 0.3 && face.xCenter < 0.7;
          const isCenteredY = face.yCenter > 0.3 && face.yCenter < 0.6;
          const isCloseEnough = face.width > 0.35; 

          if (isCenteredX && isCenteredY && isCloseEnough) {
            setIsStable(true);
            setFeedbackMsg("Perfect! Capture available.");
          
          } else if (!isCloseEnough) {
            setIsStable(false);
            setFeedbackMsg("Move closer to the camera.");
          } else {
            setIsStable(false);
            setFeedbackMsg("Center your face in the circle.");
          }
        } else {
          setIsStable(false);
          setFeedbackMsg("We can't see your face please adjust the camera.");
        }
      });

      setIsModelLoading(false);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: "user", width: 640, height: 480 } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            setCamReady(true);
            const frames = async () => {
              if (videoRef.current) await faceDetection.send({ image: videoRef.current });
              requestRef = requestAnimationFrame(frames);
            };
            frames();
          };
        }
      } catch (err) {
        setFeedbackMsg("Camera access denied");
      }
    })();

    return () => {
      cancelAnimationFrame(requestRef);
      if (faceDetection) faceDetection.close();
    };
  }, []);

  const handleCapture = useCallback(() => {
    if (!videoRef.current || !isStable || currentStep >= 5) 
      return;
    if(!images)
        setImage(true);
    
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      const data = canvas.toDataURL("image/jpeg", 0.95);
      setCapturedImages((prev) => [...prev, data]);
      setCurrentStep((prev) => prev + 1);
      setIsStable(false); 
    }

    
   
    
  }, [isStable, currentStep, capturedImages]); 

  const uploadData = async (payload: string[]) => {
    // console.log("Saving!!");
    try {
      const dataPayload =
        {
          scanId: uuid().toString(), 
          userId: ("rohit-viswakarma-pidishetti"), // Will be pulled from user-details, session
          status: "completed",
          images: payload.join(","), 
        }
      const response = await fetch("/api/notify", {
        method: "POST",
        body: JSON.stringify(dataPayload),
      });
      const data = await response.json();
      if (!response.ok) 
        throw new Error(data.error || "Error occurred");
      
      setNotificationMessage("Dentist will be connected shortly, thankyou for using our service");
      setNotification(true);
     
      // setCapturedImages([]);
      // setCurrentStep(0);
      // setImage(false);
      setSubmittable(false);
      } catch (error) {
        setNotificationMessage("We couldn't save your scan. Please try again.");
        setNotification(true);
        setCurrentStep(0);
        console.error("Sync Error:", error);
    }
       setClicked(false);
    
  }

  return (
    <div className="flex flex-col items-center bg-zinc-950 min-h-screen text-white overflow-hidden">
      <div className="w-full p-4 bg-zinc-900 flex justify-between items-center border-b border-zinc-800">
        <h2 className="text-blue-500 font-bold tracking-tighter">DentalScan AI</h2>
        <div className="text-xs bg-zinc-800 px-3 py-1 rounded-full">
          {currentStep < 5 ? `PHOTO ${currentStep + 1} / 5` : "COMPLETE"}
        </div>
      </div>
      {notification && <Notify message={notificationMessage} callback={setNotification} submitCallback={ setSubmittable} />}
      <div className="relative w-full max-w-md aspect-[3/4] bg-black">
        {currentStep < 5 ? (
          <>
            <video ref={videoRef} autoPlay playsInline  className="w-full h-full object-cover" />
           
           {/* Profile Mask to guide the user */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none"  viewBox="0 0 100 100">
              <defs>
                <mask  id="m">
                  <rect width="100" height="100" fill="white" />
                  <ellipse cx="50" cy="45" rx="30" ry="30" fill="black" />
                </mask>
              </defs>
              <rect width="100" height="100" fill="rgba(0,0,0,0.6)" mask="url(#m)" />
              <ellipse 
                cx="50" cy="45" rx="30" ry="30" 
                fill="none" 
                stroke={isStable ? "#70c206" : "#f31722"} 
                strokeWidth="0.8" 
                strokeDasharray={isStable ? "0" : "2 2"}
                className="transition-all duration-500 ease-in-out"
                style={{
                  filter: isStable ? 'drop-shadow(0 0 4px #70c206)' : 'none'
                }}
              />
            </svg>


            <div className="absolute top-4 left-0 right-0 flex justify-center">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md border text-sm transition-all ${
                isStable ? 'bg-blue-600/20 border-blue-500 text-blue-100' : 'bg-zinc-900/80 border-zinc-700 text-zinc-400'
              }`}>
                {isModelLoading ? <Loader2 className="animate-spin w-4 h-4" /> : isStable ? <CheckCircle2 className="w-4 h-4 text-blue-400" /> : <AlertCircle className="w-4 h-4" />}
                {feedbackMsg}
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black to-transparent text-center">
              <p className="text-xl font-bold mb-1">{VIEWS[currentStep].label}</p>
              <p className="text-sm text-zinc-300">{VIEWS[currentStep].instruction}</p>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center">
            <CheckCircle2 size={64} className="text-blue-500 mb-4 animate-bounce" />
            <h3 className="text-2xl font-bold">Scanning Finished</h3>
            <p className="text-zinc-500 mt-2">All 5 views have been captured successfully.</p>
            {submittable && <button onClick={() => {
              setClicked(true);
              uploadData(capturedImages);
            }} className="mt-4 px-8 py-3 bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all rounded-xl font-semibold shadow-lg shadow-blue-500/20">{!clicked ? "Submit (5/5) photos" : "Submitting..."}</button>
          }
          </div>
        )}
      </div>

      <div className="flex-1 flex items-center justify-center w-full">
        {currentStep < 5 && (
          <button
            onClick={handleCapture}
            className={`w-24 h-24 rounded-full border-4 flex items-center justify-center transition-all ${
              isStable 
                ? 'border-blue-500 bg-blue-500/10 scale-100 shadow-[0_0_30px_rgba(59,130,246,0.5)]' 
                : 'border-zinc-800 bg-transparent scale-90 grayscale opacity-40'
            }`}
          >
            <div className={`w-18 h-18 rounded-full flex items-center justify-center ${isStable ? 'bg-white' : 'bg-red-700'}`}>
              <Camera size={40} className={isStable ? 'text-blue-600' : 'text-red-500'} />
            </div>
          </button>
        )}
      </div>
  {images && 
        <div className="flex gap-2 p-4 overflow-x-auto w-full">
          {VIEWS.map((v, i) => (
            <div 
              key={i} 
              className={`w-16 h-20 rounded border-2 shrink-0 ${i === currentStep ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-800'}`}
            >
              {capturedImages[i] ? (
                  <img src={capturedImages[i]} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-700">{i+1}</div>
                )}
            </div>
          ))}
          </div>
        }


    <MessageSidebar threadId={"0x1"} userId={"id:001"} />
      
    </div>
  );
}