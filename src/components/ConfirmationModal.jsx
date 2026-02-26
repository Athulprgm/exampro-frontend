import { useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTimes,
  faExclamationTriangle,
} from "@fortawesome/free-solid-svg-icons";

/**
 * Reusable Confirmation Modal
 * @param {boolean} isOpen - Control visibility
 * @param {string} title - Modal title
 * @param {string} message - Modal body text
 * @param {function} onConfirm - Function to call on confirmation
 * @param {function} onCancel - Function to call on cancellation
 * @param {string} confirmText - Text for confirm button
 * @param {string} cancelText - Text for cancel button
 * @param {string} variant - 'danger' | 'warning' | 'info'
 * @param {boolean} isLoading - Show loading state on confirm button
 */
const ConfirmationModal = ({
  isOpen,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  isLoading = false,
}) => {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === "Escape") {
        onCancel();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      setTimeout(() => {
        const firstButton = modalRef.current?.querySelector("button");
        if (firstButton) firstButton.focus();
      }, 100);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const getVariantStyles = () => {
    return {
      iconColor: "text-violet-500",
      btnClass: "bg-violet-600 hover:bg-violet-700 text-white",
      icon: faExclamationTriangle,
    };
  };

  const { iconColor, btnClass, icon } = getVariantStyles();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-[#07070b]/80 backdrop-blur-md transition-opacity"
        onClick={onCancel}
      ></div>

      {/* Modal Content */}
      <div
        ref={modalRef}
        className="relative bg-[#0F0F1A] border border-violet-500/10 rounded-2xl shadow-2xl w-full max-w-sm p-8 transform transition-all animate-scale-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button
          onClick={onCancel}
          className="absolute top-6 right-6 text-[var(--text-muted)] hover:text-white transition-colors"
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-violet-500/10 flex items-center justify-center mb-6 border border-violet-500/20">
            <FontAwesomeIcon icon={icon} className="text-2xl text-violet-500" />
          </div>

          <h3
            id="modal-title"
            className="text-xl font-bold text-white mb-2 tracking-tight"
          >
            {title}
          </h3>
          <p className="text-slate-400 mb-8 text-sm leading-relaxed px-2">
            {message}
          </p>

          <div className="flex flex-col gap-3 w-full">
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2"
            >
              {isLoading && (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              )}
              {confirmText}
            </button>
            <button
              onClick={onCancel}
              className="w-full h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-slate-300 font-bold text-xs uppercase tracking-widest transition-all"
            >
              {cancelText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
