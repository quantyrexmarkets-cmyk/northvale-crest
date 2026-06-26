import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight, ArrowLeft, Camera, Upload, Check,
  IdCard, ScanFace, RotateCw, Loader2, AlertCircle, X
} from "lucide-react";
import { kyc, auth } from "../lib/api";

const ID_TYPES = [
  { value: "passport",        label: "Passport",         requiresBack: false, desc: "Photo page only" },
  { value: "national_id",     label: "National ID",      requiresBack: true,  desc: "Front and back required" },
  { value: "drivers_license", label: "Driver's License", requiresBack: true,  desc: "Front and back required" },
];

export default function KycVerifyIdentity() {
  const navigate = useNavigate();
  const [kycStatus, setKycStatus] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [allowResubmit, setAllowResubmit] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await auth.me();
        if (!cancelled) setKycStatus(data?.user?.kycStatus || null);
      } catch (e) {
        // ignore — fall through to upload flow
      } finally {
        if (!cancelled) setCheckingStatus(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);
  const [docType, setDocType] = useState(null);
  const [frontFile, setFrontFile] = useState(null);
  const [backFile, setBackFile] = useState(null);
  const [selfieFile, setSelfieFile] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitProgress, setSubmitProgress] = useState({ current: 0, total: 0, label: "" });

  const requiresBack = docType?.requiresBack;

  const nextStep = () => {
    if (step === 1 && !requiresBack) setStep(3);
    else setStep(s => s + 1);
  };
  const prevStep = () => {
    if (step === 3 && !requiresBack) setStep(1);
    else setStep(s => Math.max(0, s - 1));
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
      setStep(5);
    } catch (err) {
      setError(err?.message || "Upload failed. Please try again.");
      setSubmitting(false);
    }
  };

  const stepLabel = () => {
    const total = requiresBack ? 4 : 3;
    if (step === 0) return "Step 1 of 4 · Document Type";
    if (step === 1) return `Step 2 of ${total} · Front of ${docType?.label}`;
    if (step === 2) return `Step 3 of ${total} · Back of ${docType?.label}`;
    if (step === 3) return `Step ${requiresBack ? 4 : 3} of ${total} · Selfie`;
    if (step === 4) return "Submitting";
    if (step === 5) return "Complete";
    return "";
  };

  const progressPct = step === 5 ? 100 : ((step + 1) / 6) * 100;
  const currentFile = step === 1 ? frontFile : step === 2 ? backFile : selfieFile;

  const handleContinue = () => {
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
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col">

      {/* Top bar */}
      <div className="bg-navy text-cream flex items-center justify-between px-5 py-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <ScanFace className="w-4 h-4 text-gold flex-shrink-0" />
          <div>
            <p className="text-cream font-bold text-sm tracking-wide">Identity Verification</p>
            <p className="text-cream/50 text-[10px] tracking-wider uppercase">{stepLabel()}</p>
          </div>
        </div>
        {step < 4 && (
          <button
            onClick={() => navigate(-1)}
            className="p-1.5 text-cream/60 hover:text-cream hover:bg-cream/10 rounded transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Progress bar */}
      <div className="h-0.5 bg-navy/10 flex-shrink-0">
        <motion.div
          className="h-full bg-gold"
          initial={{ width: 0 }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.35 }}
        />
      </div>

      {/* Status gate — block flow if already submitted/approved */}
      {!checkingStatus && !allowResubmit && (kycStatus === "submitted" || kycStatus === "approved" || kycStatus === "verified") && (
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-md mx-auto px-5 py-12 space-y-6">
            <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
              kycStatus === "submitted" ? "bg-gold/15" : "bg-emerald-50 border-2 border-emerald-300"
            }`}>
              {kycStatus === "submitted" ? (
                <Loader2 className="w-7 h-7 text-gold animate-spin" />
              ) : (
                <Check className="w-9 h-9 text-emerald-600" strokeWidth={2.5} />
              )}
            </div>
            <div className="text-center">
              <p className="text-navy font-bold text-lg">
                {kycStatus === "submitted" ? "Documents Under Review" : "Identity Verified"}
              </p>
              <p className="text-navy/60 text-xs font-light mt-2 leading-relaxed max-w-xs mx-auto">
                {kycStatus === "submitted"
                  ? "Your identity documents are with our compliance team. This typically takes 1–3 business days. You will receive an email once verification is complete."
                  : "Your identity has been verified. All banking features are unlocked."}
              </p>
            </div>
            <div className="flex flex-col gap-2 max-w-xs mx-auto pt-2">
              <button
                onClick={() => navigate("/dashboard")}
                className="px-8 py-2.5 bg-navy hover:bg-navy/90 text-cream text-xs font-bold tracking-[0.2em] uppercase rounded transition"
              >
                Back to Dashboard
              </button>
              {kycStatus === "submitted" && (
                <button
                  onClick={() => setAllowResubmit(true)}
                  className="px-8 py-2.5 text-navy/60 hover:text-navy text-[11px] font-semibold tracking-wider uppercase rounded transition"
                >
                  Re-submit documents
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Body */}
      {(checkingStatus || allowResubmit || (kycStatus !== "submitted" && kycStatus !== "approved" && kycStatus !== "verified")) && (
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-md mx-auto px-5 py-8">
          <AnimatePresence mode="wait">

            {step === 0 && (
              <motion.div
                key="type"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="space-y-3"
              >
                <div className="mb-6">
                  <p className="text-navy text-base font-semibold">Choose your ID document</p>
                  <p className="text-navy/60 text-xs font-light mt-1 leading-relaxed">
                    Select the type of identification you will provide.
                  </p>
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

            {step === 3 && (
              <PhotoCaptureStep
                key="selfie"
                title="Take a selfie"
                description="Position your face within the oval. Good lighting, no glasses or hats."
                file={selfieFile}
                setFile={setSelfieFile}
                facingMode="user"
                isSelfie
              />
            )}

            {step === 4 && (
              <motion.div
                key="submit"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-20 text-center space-y-6"
              >
                <div className="w-16 h-16 mx-auto rounded-full bg-gold/15 flex items-center justify-center">
                  <Loader2 className="w-7 h-7 text-gold animate-spin" />
                </div>
                <div>
                  <p className="text-navy font-semibold text-sm">Submitting your documents</p>
                  <p className="text-navy/60 text-xs font-light mt-1">
                    Uploading {submitProgress.label}... ({submitProgress.current} of {submitProgress.total})
                  </p>
                </div>
                <div className="w-full max-w-xs mx-auto bg-navy/5 rounded-full h-1.5 overflow-hidden">
                  <motion.div
                    className="h-full bg-gold"
                    initial={{ width: 0 }}
                    animate={{ width: `${(submitProgress.current / submitProgress.total) * 100}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-20 text-center space-y-6"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.1 }}
                  className="w-20 h-20 mx-auto rounded-full bg-emerald-50 border-2 border-emerald-300 flex items-center justify-center"
                >
                  <Check className="w-9 h-9 text-emerald-600" strokeWidth={2.5} />
                </motion.div>
                <div>
                  <p className="text-navy font-bold text-lg">Verification submitted</p>
                  <p className="text-navy/60 text-xs font-light mt-2 leading-relaxed max-w-xs mx-auto">
                    Our team will review your documents within 24-48 hours.
                    You will receive an email confirmation once complete.
                  </p>
                </div>
                <button
                  onClick={() => { window.location.href = "/dashboard"; }}
                  className="mt-4 px-8 py-2.5 bg-navy hover:bg-navy/90 text-cream text-xs font-bold tracking-[0.2em] uppercase rounded transition"
                >
                  Back to Dashboard
                </button>
              </motion.div>
            )}

          </AnimatePresence>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 flex items-start gap-2 bg-red-50 border border-red-200 px-3 py-2.5 rounded"
            >
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 text-xs leading-relaxed">{error}</p>
            </motion.div>
          )}
        </div>
      </div>

      )}

      {/* Footer nav */}
      {step > 0 && step < 4 && (
        <div className="border-t border-navy/10 bg-cream px-5 py-4 flex items-center gap-3 flex-shrink-0">
          <button
            onClick={prevStep}
            disabled={submitting}
            className="px-4 py-2.5 text-navy/70 hover:text-navy text-xs font-bold tracking-[0.2em] uppercase flex items-center gap-1.5 disabled:opacity-40 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
          <button
            onClick={handleContinue}
            disabled={submitting}
            className="flex-1 py-2.5 bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-2 transition"
          >
            {step === 3 ? "Submit Verification" : "Continue"}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

function PhotoCaptureStep({
  title,
  description,
  file,
  setFile,
  facingMode = "environment",
  isSelfie = false,
}) {
  const [mode, setMode] = useState(file ? "preview" : "choose");
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);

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

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => () => stopCamera(), []);

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (isSelfie) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        const filename = isSelfie ? "selfie.jpg" : "document.jpg";
        setFile(new File([blob], filename, { type: "image/jpeg" }));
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
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      className="space-y-5"
    >
      <div>
        <p className="text-navy text-base font-semibold">{title}</p>
        <p className="text-navy/60 text-xs font-light mt-1 leading-relaxed">{description}</p>
      </div>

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
            <p className="text-red-600 text-[11px] mt-1">{cameraError}</p>
          )}
        </div>
      )}

      {mode === "camera" && (
        <div className="space-y-4">
          {isSelfie ? (
            <div className="flex flex-col items-center gap-3">
              <div className="relative" style={{ width: 260, height: 320 }}>
                <div
                  className="absolute inset-0 rounded-[50%] overflow-hidden border-4 border-gold"
                  style={{
                    zIndex: 1,
                    boxShadow: "0 0 0 9999px rgba(0,0,0,0.55)",
                  }}
                >
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                </div>
              </div>
              <p className="text-navy/50 text-[11px] font-light tracking-wide text-center">
                Centre your face · look straight ahead
              </p>
            </div>
          ) : (
            <div className="relative bg-black rounded-lg overflow-hidden aspect-[4/3]">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-5 border-2 border-gold/60 rounded-md" />
                <div className="absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 border-gold rounded-tl" />
                <div className="absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 border-gold rounded-tr" />
                <div className="absolute bottom-4 left-4 w-5 h-5 border-b-2 border-l-2 border-gold rounded-bl" />
                <div className="absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 border-gold rounded-br" />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              onClick={() => { stopCamera(); setMode("choose"); }}
              className="px-4 py-2.5 text-navy/70 hover:text-navy text-xs font-bold tracking-[0.15em] uppercase transition"
            >
              Cancel
            </button>
            <button
              onClick={capturePhoto}
              className="flex-1 py-3 bg-navy hover:bg-navy/90 text-cream text-xs font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-2 transition"
            >
              <Camera className="w-3.5 h-3.5" />
              {isSelfie ? "Take Selfie" : "Capture"}
            </button>
          </div>
        </div>
      )}

      {mode === "preview" && file && (
        <div className="space-y-3">
          {isSelfie ? (
            <div className="flex flex-col items-center gap-3">
              <div
                className="relative rounded-full overflow-hidden border-4 border-emerald-400"
                style={{ width: 220, height: 220 }}
              >
                <img
                  src={URL.createObjectURL(file)}
                  alt="Selfie preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 right-3 bg-emerald-600 text-white text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Check className="w-2.5 h-2.5" strokeWidth={3} /> OK
                </div>
              </div>
            </div>
          ) : (
            <div className="relative bg-navy/5 rounded-lg overflow-hidden aspect-[4/3] border-2 border-emerald-300">
              <img
                src={URL.createObjectURL(file)}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-bold tracking-wider uppercase px-2 py-1 rounded flex items-center gap-1">
                <Check className="w-3 h-3" strokeWidth={3} /> Captured
              </div>
            </div>
          )}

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
