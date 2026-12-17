import React from "react";

interface InputFieldProps {
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isEditable?: boolean;
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  type = "text",
  value,
  onChange,
  isEditable = true,
}) => {
  return (
    <div className="flex flex-col mb-4">
      <label className="mb-2 text-gray-700">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        disabled={!isEditable}
        className={`border border-gray-300 p-2 rounded ${
          !isEditable ? "bg-gray-100" : ""
        }`}
      />
    </div>
  );
};

interface TextAreaProps {
  label: string;
  value: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: (e: any) => void;
  isEditable?: boolean;
}

const TextAreaField: React.FC<TextAreaProps> = ({
  label,
  value,
  onChange,
  isEditable = true,
}) => {
  return (
    <div className="flex flex-col mb-4">
      <label className="mb-2 text-gray-700">{label}</label>
      <textarea
        value={value}
        onChange={onChange}
        disabled={!isEditable}
        className={`border border-gray-300 p-2 rounded ${
          !isEditable ? "bg-gray-100" : ""
        }`}
      />
    </div>
  );
};

// Dropdown.tsx
interface DropdownProps {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

const Dropdown: React.FC<DropdownProps> = ({
  label,
  options,
  value,
  onChange,
}) => {
  return (
    <div className="flex flex-col mb-4">
      <label className="mb-2 text-gray-700">{label}</label>
      <select
        value={value}
        onChange={onChange}
        className="border border-gray-300 p-2 rounded"
      >
        <option value="">Select an option</option>
        {options.map((option, index) => (
          <option key={index} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

interface FormFields {
  fields: [
    {
      label: string;
      options?: [{ label: string; value: string }];
      value: string;
      type: string;
      isEditable: boolean;
    }
  ];
  validation: { handleChange: () => void };
}

const FormFields: React.FC<FormFields> = ({ fields, validation }) => {
  return (
    <form>
      {(fields || []).map((f, i) => {
        return (
          <>
            {f.type === "select" ? (
              <Dropdown
                label={f.label}
                options={f.options || []}
                value={f.value}
                onChange={validation.handleChange}
              />
            ) : f.type === "textarea" ? (
              <TextAreaField
                label={f.label}
                value={f.value}
                onChange={validation.handleChange}
              />
            ) : (
              <InputField
                key={i}
                label={f.label}
                type={f.type}
                value={f.value}
                onChange={validation.handleChange}
                isEditable={f.isEditable || false}
              />
            )}
          </>
        );
      })}
    </form>
  );
};

export default FormFields;
