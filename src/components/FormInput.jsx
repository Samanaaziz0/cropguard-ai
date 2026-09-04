/**
 * Labeled text input with icon + inline error used across the auth
 * and field forms — keeps styling consistent everywhere.
 */
export default function FormInput({
  label,
  icon,
  error,
  hint,
  ...inputProps
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-soil-700 uppercase tracking-wide mb-1.5">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-soil-400">
            {icon}
          </div>
        )}
        <input
          {...inputProps}
          className={`w-full ${icon ? 'pl-10' : 'pl-3'} pr-3 py-2.5 rounded-lg border text-sm text-soil-900 placeholder-soil-300 bg-white outline-none transition-all focus:ring-2 ${
            error
              ? 'border-danger-300 focus:border-danger-400 focus:ring-danger-100'
              : 'border-soil-200 focus:border-leaf-400 focus:ring-leaf-100'
          }`}
        />
      </div>
      {error ? (
        <p className="mt-1.5 text-xs text-danger-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-soil-400">{hint}</p>
      ) : null}
    </div>
  );
}
