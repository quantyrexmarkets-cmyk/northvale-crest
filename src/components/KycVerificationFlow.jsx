import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, ArrowRight, ArrowLeft, Camera, Upload, Check,
  IdCard, FileText, ScanFace, RotateCw, Loader2, AlertCircle
} from "lucide-react";
import { kyc } from "../lib/api";

const ID_TYPES = [
  { value: "passport",        label: "Passport",          requiresBack: false, desc: "Photo page only" },
  { value: "national_id",     label: "National ID",       requiresBack: true,  desc: "Front and back required" },
  { value: "drivers_license", label: "Driver's License",  requiresBack: true,  desc: "Front and back required" },
];

export default function KycVerificationFlow({ onClose, onSuccess }) {
  const [step, setStep] = useState(0); // 0=type, 1=front, 2=back, 3=selfie, 4=submit, 5=done
  const [docType, setDocType] = useState(null);
  const [frontFile, setFrontFile] = useState(null);
  const [backFile, setBackFile] = useState(null);
  const [selfieFile, setSelfieFile] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitProgress, setSubmitProgress] = useState({ current: 0, total: 0, label: "" });

  const requiresBack = docType?.requiresBack;
  const totalUploadSteps = requiresBack ? 3 : 2;

  // Advance helper that skips back step for passport
  const nextStep = () => {
    if (step === 1 && !requiresBack) setStep(3);   // skip back, go straight to selfie
    else setStep(step + 1);
  };
  const prevStep = () => {
    if (step === 3 && !requiresBack) setStep(1);   // back from selfie skips back
    else setStep(Math.max(0, step - 1));
  };

  const handleTypeSelect = (type) => {
    setDocType(type);
    setError("");
    setStep(1);
  };

  const handleSubmit = async () => {
    setError("");
    setSubmitting(true);

    try {
      const uploads = [
        { file: frontFile, type: docType.value + "_front", label: "front of ID" },
        ...(requiresBack ? [{ file: backFile, type: docType.value + "_back", label: "back of ID" }] : []),
        { file: selfieFile, type: "selfie", label: "selfie" },
      ];

      for (let i = 0; i < uploads.length; i++) {
        const u = uploads[i];
        setSubmitProgress({ current: i + 1, total: uploads.length, label: u.label });
        await kyc.upload(u.file, u.type);
      }

      setStep(5); // done
      // Trigger refresh after a moment
      setTimeout(() => {
        if (onSuccess) onSuccess();
      }, 2000);
    } catch (err) {
      setError(err?.message || "Upload failed. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-navy/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-cream w-full max-w-md rounded-t-2xl sm:rounded-md shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-navy text-cream flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <ScanFace className="w-4 h-4 text-gold flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-cream font-bold text-sm tracking-wide truncate">Identity Verification</p>
              <p className="text-cream/50 text-[10px] tracking-wider uppercase">
                {step === 0 && "Step 1 of 4 · Document Type"}
                {step === 1 && `Step 2 of 4 · Front of ${docType?.label}`}
                {step === 2 && `Step 3 of 4 · Back of ${docType?.label}`}
                {step === 3 && `Step ${requiresBack ? 4 : 3} of 4 · Selfie`}
                {step === 4 && "Submitting"}
                {step === 5 && "Complete"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-cream/60 hover:text-cream hover:bg-cream/10 rounded transition" disabled={submitting}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-navy/5 flex-shrink-0">
          <motion.div
            className="h-full bg-gold"
            initial={{ width: 0 }}
            animate={{ width: `${((step + 1) / 6) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Body */}
        <div className="px-5 py-5 overflow-y-auto flex-1">
          <AnimatePresence mode="wait">
            {/* ─── STEP 0: ID Type ─── */}
            {step === 0 && (
              <motion.div
                key="type"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-3"
              >
                <div className="mb-4">
                  <p className="text-navy text-sm font-semibold">Choose your ID document</p>
                  <p className="text-navy/60 text-xs font-light mt-1">Select the type of identification you will provide.</p>
                </div>
                {ID_TYPES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => handleTypeSelect(t)}
                    className="w-full p-4 border-2 border-navy/15 hover:border-gold bg-white text-left rounded transition flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-full bg-navy/5 group-hover:bg-gold/15 flex items-center justify-center transition">
                      <IdCard className="w-4 h-4 text-navy group-hover:text-gold transition" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-navy font-semibold text-sm">{t.label}</p>
                      <p className="text-navy/50 text-[11px] font-light">{t.desc}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-navy/30 group-hover:text-gold transition" />
                  </button>
                ))}
              </motion.div>
            )}

            {/* ─── STEP 1: Front ─── */}
            {step === 1 && (
              <PhotoCaptureStep
                key="front"
                title={`Front of ${docType?.label}`}
                description="Make sure all details are clear and the entire document is visible."
                file={frontFile}
                setFile={setFrontFile}
                facingMode="environment"
              />
            )}

            {/* ─── STEP 2: Back ─── */}
            {step === 2 && (
              <PhotoCaptureStep
                key="back"
                title={`Back of ${docType?.label}`}
                description="Capture the back of your document showing all signatures and codes."
                file={backFile}
                setFile={setBackFile}
                facingMode="environment"
              />
            )}

            {/* ─── STEP 3: Selfie ─── */}
            {step === 3 && (
              <PhotoCaptureStep
                key="selfie"
                title="Take a selfie"
                description="Position your face in good lighting. Remove glasses and hats."
                file={selfieFile}
                setFile={setSelfieFile}
                facingMode="user"
                isSelfie
              />
            )}

            {/* ─── STEP 4: Submitting ─── */}
            {step === 4 && (
              <motion.div
                key="submit"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-8 text-center space-y-4"
              >
                <div className="w-16 h-16 mx-auto rounded-full bg-gold/15 flex items-center justify-center">
                  <Loader2 className="w-7 h-7 text-gold animate-spin" />
                </div>
                <div>
                  <p className="text-navy font-semibold text-sm">Submitting your documents</p>
                  <p className="text-navy/60 text-xs font-light mt-1">
                    Uploading {submitProgress.label}… ({submitProgress.current} of {submitProgress.total})
                  </p>
                </div>
                <div className="w-full bg-navy/5 rounded-full h-1.5 overflow-hidden">
                  <motion.div
                    className="h-full bg-gold"
                    initial={{ width: 0 }}
                    animate={{ width: `${(submitProgress.current / submitProgress.total) * 100}%` }}
                  />
                </div>
              </motion.div>
            )}

            {/* ─── STEP 5: Done ─── */}
            {step === 5 && (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-10 text-center space-y-4"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.1 }}
                  className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border-2 border-emerald-300 flex items-center justify-center"
                >
                  <Check className="w-7 h-7 text-emerald-600" strokeWidth={3} />
                </motion.div>
                <div>
                  <p className="text-navy font-bold text-base">Verification submitted</p>
                  <p className="text-navy/60 text-xs font-light mt-2 leading-relaxed px-4">
                    Our verification team will review your documents within 24–48 hours.
                    You'll receive an email once complete.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 px-3 py-2.5 rounded">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 text-xs leading-relaxed">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {step > 0 && step < 4 && (
          <div className="px-5 py-4 border-t border-navy/10 bg-cream flex items-center gap-3 flex-shrink-0">
            <button
              onClick={prevStep}
              disabled={submitting}
              className="px-4 py-2.5 text-navy/70 hover:text-navy text-xs font-bold tracking-[0.2em] uppercase flex items-center gap-1.5 disabled:opacity-40"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <button
              onClick={() => {
                const currentFile = step === 1 ? frontFile : step === 2 ? backFile : selfieFile;
                if (!currentFile) {
                  setError("Please capture or upload a photo to continue.");
                  return;
                }
                setError("");
                if (step === 3) {
                  setStep(4);
                  handleSubmit();
                } else {
                  nextStep();
                }
              }}
              disabled={submitting}
              className="flex-1 py-2.5 bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-2"
            >
              {step === 3 ? "Submit Verification" : "Continue"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

/* ═════════════ PHOTO CAPTURE SUBCOMPONENT ═════════════ */
function PhotoCaptureStep({ title, description, file, setFile, facingMode = "environment", isSelfie = false }) {
  const [mode, setMode] = useState(file ? "preview" : "choose"); // choose | camera | preview
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Start camera
  const startCamera = async () => {
    setCameraError("");
    setMode("camera");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err) {
      console.error("Camera error:", err);
      setCameraError(
        err?.name === "NotAllowedError"
          ? "Camera permission denied. Use the upload option instead."
          : "Could not access camera. Use the upload option instead."
      );
      setMode("choose");
    }
  };

  // Stop camera when leaving
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (isSelfie) {
      // Mirror selfie
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        const filename = isSelfie ? "selfie.jpg" : "document.jpg";
        const capturedFile = new File([blob], filename, { type: "image/jpeg" });
        setFile(capturedFile);
        stopCamera();
        setMode("preview");
      },
      "image/jpeg",
      0.9
    );
  };

  const handleFileUpload = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) {
      setCameraError("File must be under 8MB.");
      return;
    }
    setFile(f);
    setMode("preview");
  };

  const retake = () => {
    setFile(null);
    setMode("choose");
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      className="space-y-4"
    >
      <div>
        <p className="text-navy text-sm font-semibold">{title}</p>
        <p className="text-navy/60 text-xs font-light mt-1 leading-relaxed">{description}</p>
      </div>

      {/* CHOOSE MODE */}
      {mode === "choose" && (
        <div className="space-y-2.5">
          <button
            onClick={startCamera}
            className="w-full p-4 border-2 border-navy/15 hover:border-gold bg-white rounded flex items-center gap-3 transition group"
          >
            <div className="w-10 h-10 rounded-full bg-navy/5 group-hover:bg-gold/15 flex items-center justify-center transition">
              <Camera className="w-4 h-4 text-navy group-hover:text-gold transition" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-navy font-semibold text-sm">Use camera</p>
              <p className="text-navy/50 text-[11px] font-light">Recommended · best quality</p>
            </div>
          </button>

          <label className="block w-full p-4 border-2 border-navy/15 hover:border-gold bg-white rounded cursor-pointer transition group">
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg"
              capture={isSelfie ? "user" : "environment"}
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-navy/5 group-hover:bg-gold/15 flex items-center justify-center transition">
                <Upload className="w-4 h-4 text-navy group-hover:text-gold transition" />
              </div>
              <div className="flex-1">
                <p className="text-navy font-semibold text-sm">Upload from gallery</p>
                <p className="text-navy/50 text-[11px] font-light">JPG or PNG · max 8MB</p>
              </div>
            </div>
          </label>

          {cameraError && (
            <p className="text-red-700 text-[11px] mt-2">{cameraError}</p>
          )}
        </div>
      )}

      {/* CAMERA MODE */}
      {mode === "camera" && (
        <div className="space-y-3">
          <div className="relative bg-black rounded overflow-hidden aspect-[4/3]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${isSelfie ? "scale-x-[-1]" : ""}`}
            />
            {/* Frame guides */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-4 border-2 border-gold/50 rounded" />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { stopCamera(); setMode("choose"); }}
              className="px-4 py-2.5 text-navy/70 hover:text-navy text-xs font-bold tracking-[0.15em] uppercase"
            >
              Cancel
            </button>
            <button
              onClick={capturePhoto}
              className="flex-1 py-2.5 bg-navy hover:bg-navy/90 text-cream text-xs font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-2"
            >
              <Camera className="w-3.5 h-3.5" /> Capture
            </button>
          </div>
        </div>
      )}

      {/* PREVIEW MODE */}
      {mode === "preview" && file && (
        <div className="space-y-3">
          <div className="relative bg-navy/5 rounded overflow-hidden aspect-[4/3] border-2 border-emerald-300">
            <img
              src={URL.createObjectURL(file)}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-bold tracking-wider uppercase px-2 py-1 rounded flex items-center gap-1">
              <Check className="w-3 h-3" strokeWidth={3} /> Captured
            </div>
          </div>
          <button
            onClick={retake}
            className="w-full py-2 text-navy/70 hover:text-navy text-xs font-bold tracking-[0.15em] uppercase flex items-center justify-center gap-1.5 border border-navy/15 hover:border-navy/30 rounded transition"
          >
            <RotateCw className="w-3.5 h-3.5" /> Retake
          </button>
        </div>
      )}
    </motion.div>
  );
}
