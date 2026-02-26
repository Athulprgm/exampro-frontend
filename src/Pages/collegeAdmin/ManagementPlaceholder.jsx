import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faTools } from "@fortawesome/free-solid-svg-icons";

const ManagementPlaceholder = ({ title }) => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
      <div className="p-8 rounded-full bg-primary/10 text-primary animate-bounce">
        <FontAwesomeIcon icon={faTools} size="3x" />
      </div>
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-white">{title}</h1>
        <p className="text-[var(--muted)] max-w-md mx-auto">
          This module is currently being optimized for the new design system.
          Please check back shortly.
        </p>
      </div>
      <button
        onClick={() => navigate(-1)}
        className="btn-primary flex items-center gap-2"
      >
        <FontAwesomeIcon icon={faArrowLeft} />
        Go Back
      </button>
    </div>
  );
};

export default ManagementPlaceholder;
