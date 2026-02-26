import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

/**
 * Reusable Input Field Component with consistent styling
 */
const Input = ({
  type = "text",
  label,
  icon,
  placeholder,
  value,
  onChange,
  required = false,
  disabled = false,
  name,
  error,
  className = "",
  ...props
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="text-sm font-medium text-[var(--muted)] ml-1">
          {label}
          {required && <span className="text-[var(--danger)] ml-1">*</span>}
        </label>
      )}

      <div className="relative group">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--muted)] group-focus-within:text-[var(--primary)] transition-colors">
            <FontAwesomeIcon icon={icon} />
          </div>
        )}

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
          className={`input-field ${icon ? "pl-11" : "pl-4"} ${error ? "border-[var(--danger)]" : ""} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
          {...props}
        />
      </div>

      {error && (
        <p className="text-xs text-[var(--danger)] ml-1 mt-1 animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
};

/**
 * Textarea variant with same styling
 */
export const Textarea = ({
  label,
  icon,
  placeholder,
  value,
  onChange,
  required = false,
  disabled = false,
  name,
  error,
  rows = 3,
  className = "",
  ...props
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="text-sm font-medium text-[var(--muted)] ml-1">
          {label}
          {required && <span className="text-[var(--danger)] ml-1">*</span>}
        </label>
      )}

      <div className="relative group">
        {icon && (
          <div className="absolute top-4 left-4 pointer-events-none text-[var(--muted)] group-focus-within:text-[var(--primary)] transition-colors">
            <FontAwesomeIcon icon={icon} />
          </div>
        )}

        <textarea
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
          rows={rows}
          className={`input-field ${icon ? "pl-11" : "pl-4"} resize-none ${error ? "border-[var(--danger)]" : ""} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
          {...props}
        />
      </div>

      {error && (
        <p className="text-xs text-[var(--danger)] ml-1 mt-1 animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
};

/**
 * Select dropdown variant
 */
export const Select = ({
  label,
  options = [],
  placeholder = "Select an option",
  value,
  onChange,
  required = false,
  disabled = false,
  name,
  error,
  className = "",
  ...props
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="text-sm font-medium text-[var(--muted)] ml-1">
          {label}
          {required && <span className="text-[var(--danger)] ml-1">*</span>}
        </label>
      )}

      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={`input-glass appearance-none ${error ? "border-[var(--danger)]" : ""} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option, idx) => (
          <option key={idx} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-xs text-[var(--danger)] ml-1 mt-1 animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
