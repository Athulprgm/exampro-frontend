import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheckCircle,
  faExclamationCircle,
  faExclamationTriangle,
  faInfoCircle,
} from "@fortawesome/free-solid-svg-icons";

/**
 * Reusable Alert Box Component
 * @param {string} type - 'success' | 'error' | 'warning' | 'info'
 * @param {string} title - Optional title
 * @param {string} message - Alert message
 * @param {boolean} icon - Whether to show the icon
 */
const AlertBox = ({ type = "info", title, message, showIcon = true }) => {
  const styles = {
    success: {
      container: "bg-[var(--success)]/10 border-[var(--success)]/20",
      iconColor: "text-[var(--success)]",
      icon: faCheckCircle,
      titleColor: "text-[var(--success)]",
    },
    error: {
      container: "bg-[var(--error)]/10 border-[var(--error)]/20",
      iconColor: "text-[var(--error)]",
      icon: faExclamationCircle,
      titleColor: "text-[var(--error)]",
    },
    warning: {
      container: "bg-[var(--warning)]/10 border-[var(--warning)]/20",
      iconColor: "text-[var(--warning)]",
      icon: faExclamationTriangle,
      titleColor: "text-[var(--warning)]",
    },
    info: {
      container: "bg-[var(--info)]/10 border-[var(--info)]/20",
      iconColor: "text-[var(--info)]",
      icon: faInfoCircle,
      titleColor: "text-[var(--info)]",
    },
  };

  const style = styles[type] || styles.info;

  return (
    <div
      className={`relative w-full rounded-xl border p-4 ${style.container} flex gap-4`}
      role="alert"
    >
      {showIcon && (
        <div className={`shrink-0 ${style.iconColor} pt-0.5`}>
          <FontAwesomeIcon icon={style.icon} className="text-lg" />
        </div>
      )}
      <div className="flex-1">
        {title && (
          <h4 className={`font-bold text-sm mb-1 ${style.titleColor}`}>
            {title}
          </h4>
        )}
        <div className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {message}
        </div>
      </div>
    </div>
  );
};

export default AlertBox;
