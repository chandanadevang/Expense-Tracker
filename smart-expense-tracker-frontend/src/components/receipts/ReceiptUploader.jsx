import React, { useState, useRef, useEffect } from 'react';
import { Upload, Camera, CheckCircle2 } from 'lucide-react';
import Button from '../common/Button';

export default function ReceiptUploader({ onFileSelected, isLoading = false }) {
  // File & preview state
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Camera modal state
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [capturedFile, setCapturedFile] = useState(null);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [stream]);

  // Drag & drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // File selection handler
  const handleFile = (file) => {
    if (!file) return;
    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  // Camera handling
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setShowCamera(true);
      setCameraError(null);
    } catch (err) {
      console.error('Camera error:', err);
      setCameraError(err.message || 'Unable to access camera');
      // fallback to file picker
      fileInputRef.current?.click();
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], `receipt-${Date.now()}.jpg`, {
            type: 'image/jpeg',
          });
          setCapturedFile(file);
          handleFile(file);
          // stop camera after capture
          if (stream) {
            stream.getTracks().forEach((t) => t.stop());
            setStream(null);
          }
          setShowCamera(false);
        }
      },
      'image/jpeg',
      0.92
    );
  };

  const retakePhoto = async () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
    setCapturedFile(null);
    await startCamera();
  };

  const closeCameraModal = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
    setShowCamera(false);
    setCameraError(null);
  };

  const handleStartScan = () => {
    if (selectedFile) {
      onFileSelected(selectedFile);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 640, margin: '0 auto' }}>
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragActive ? 'var(--primary)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-md)',
          padding: '2.5rem 1.5rem',
          textAlign: 'center',
          backgroundColor: dragActive ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-input)',
          transition: 'all 0.2s ease',
          cursor: 'pointer',
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        {previewUrl ? (
          <div style={{ marginBottom: '1rem' }}>
            <img
              src={previewUrl}
              alt="Receipt Preview"
              style={{
                maxHeight: 220,
                maxWidth: '100%',
                borderRadius: 'var(--radius-sm)',
                boxShadow: 'var(--shadow-sm)',
              }}
            />
          </div>
        ) : (
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
            }}
          >
            <Upload size={28} />
          </div>
        )}
        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>
          {selectedFile ? selectedFile.name : 'Upload receipt image or document'}
        </h4>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginBottom: '1.25rem' }}>
          Supports PNG, JPG, WEBP, or PDF up to 10MB
        </p>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <Button variant="secondary" size="sm" icon={Upload} onClick={() => fileInputRef.current?.click()}>
            Choose File
          </Button>
          <Button variant="outline" size="sm" onClick={startCamera}>
            Take Photo
          </Button>
          {/* Camera Modal */}
          {showCamera && (
            <div
              className="modal-overlay"
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
              }}
            >
              <div
                className="modal-content"
                style={{
                  background: 'var(--bg-card)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  maxWidth: '90%',
                  maxHeight: '90%',
                }}
              >
                {cameraError ? (
                  <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{cameraError}</div>
                ) : (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ width: '100%', maxHeight: '70vh', borderRadius: 'var(--radius-sm)' }}
                  />
                )}
                <canvas ref={canvasRef} style={{ display: 'none' }} />
                <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                  <Button variant="primary" size="sm" onClick={capturePhoto}>
                    Capture
                  </Button>
                  <Button variant="secondary" size="sm" onClick={retakePhoto}>
                    Retake
                  </Button>
                  <Button variant="outline" size="sm" onClick={closeCameraModal}>
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedFile && (
        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="primary" onClick={handleStartScan} isLoading={isLoading} icon={CheckCircle2}>
            Extract Details with Claude AI
          </Button>
        </div>
      )}
    </div>
  );
}
