interface FieldBlockProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  optional?: boolean;
  maxLength: number;
}

export function FieldBlock({
  label,
  placeholder,
  value,
  onChange,
  rows = 3,
  optional = false,
  maxLength,
}: FieldBlockProps) {
  const focused = value.length > 0;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-sans font-semibold text-gray-700">
          {label}
          {optional && (
            <span className="ml-1.5 text-[10px] font-normal text-gray-400">optional</span>
          )}
        </span>
      </div>
      <div
        className="relative rounded-2xl transition-all duration-200"
        style={{
          border: `1.5px solid ${focused ? "#7c3aed" : "#e4e4e7"}`,
          background: "#ffffff",
          boxShadow: focused ? "0 0 0 3px rgba(124,58,237,0.08)" : "none",
        }}
      >
        <textarea
          rows={rows}
          value={value}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent px-4 pt-3 pb-8 text-[13px] text-gray-800 placeholder:text-gray-400 font-sans resize-none focus:outline-none leading-relaxed rounded-2xl"
        />
        <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between pointer-events-none">
          <span className="text-[11px] font-mono text-gray-300">
            {value.length}/{maxLength}
          </span>
        </div>
      </div>
    </div>
  );
}
