export const FormField = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  as = "input",
  options = [],
  required = false,
}) => {
  const commonProps = {
    name,
    value,
    onChange,
    placeholder,
    required,
    className: "input-field",
  };

  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-ink">{label}</span>
      {as === "textarea" ? (
        <textarea {...commonProps} rows={5} />
      ) : as === "select" ? (
        <select {...commonProps}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input {...commonProps} type={type} />
      )}
    </label>
  );
};
