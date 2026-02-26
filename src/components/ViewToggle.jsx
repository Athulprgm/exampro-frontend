import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTable, faThLarge } from "@fortawesome/free-solid-svg-icons";

const ViewToggle = ({ view, onViewChange }) => {
  return (
    <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 w-fit backdrop-blur-sm">
      <button
        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
          view === "table"
            ? "bg-primary text-white shadow-lg shadow-primary/20"
            : "text-[var(--muted)] hover:text-white"
        }`}
        onClick={() => onViewChange("table")}
      >
        <FontAwesomeIcon icon={faTable} className="text-sm" />
        <span className="text-sm font-medium">Table View</span>
      </button>
      <button
        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
          view === "card"
            ? "bg-primary text-white shadow-lg shadow-primary/20"
            : "text-[var(--muted)] hover:text-white"
        }`}
        onClick={() => onViewChange("card")}
      >
        <FontAwesomeIcon icon={faThLarge} className="text-sm" />
        <span className="text-sm font-medium">Card View</span>
      </button>
    </div>
  );
};

export default ViewToggle;
