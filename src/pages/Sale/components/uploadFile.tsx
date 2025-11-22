import React, { useEffect, useMemo } from "react";

type Props = {
  multiple?: boolean;
  value: File[]; // parent cung cấp
  onChange: (files: File[]) => void; // emit files lên parent
  maxFiles?: number;
};

export function FilePreviewInput({
  multiple = true,
  value,
  onChange,
  maxFiles = 12,
}: Props) {
  // Tạo object URLs từ value (Files đến từ parent)
  const urls = useMemo(() => value.map((f) => URL.createObjectURL(f)), [value]);

  useEffect(() => {
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [urls]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    const images = files.filter((f) => f.type.startsWith("image/"));
    const next = multiple ? images.slice(0, maxFiles) : images.slice(0, 1);
    onChange(next);
    e.currentTarget.value = "";
  };

  const removeAt = (idx: number) => {
    const next = [...value];
    next.splice(idx, 1);
    onChange(next);
  };

  const clearAll = () => onChange([]);

  return (
    <div className="border rounded-2xl p-4 bg-gray-50">
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={handleChange}
        className="block w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0
                   file:bg-gray-900 file:text-white hover:file:bg-gray-800 cursor-pointer"
      />

      {value.length > 0 && (
        <>
          <div className="flex items-center justify-between mt-4 mb-2">
            <h3 className="text-sm font-semibold">Selected ({value.length})</h3>
            <button
              type="button"
              onClick={clearAll}
              className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200"
            >
              Clear all
            </button>
          </div>

          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {value.map((file, i) => (
              <li
                key={`${file.name}-${file.size}-${file.lastModified}-${i}`}
                className="group relative rounded-xl border bg-white overflow-hidden shadow-sm"
              >
                <div className="aspect-square overflow-hidden">
                  <img
                    src={urls[i]}
                    alt={file.name}
                    className="h-full w-full object-contain bg-white"
                    loading="lazy"
                  />
                </div>
                <div className="p-2">
                  <p className="truncate text-xs font-medium">{file.name}</p>
                  <p className="text-[11px] text-gray-500">
                    {(file.size / 1024).toFixed(0)} KB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeAt(i)}
                  className="absolute top-2 right-2 rounded-full px-2 py-1 text-xs
                             bg-black/70 text-white opacity-0 group-hover:opacity-100 transition"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
