import { Search, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchBar = ({ value, onChange, placeholder = "Search dishes..." }: SearchBarProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div
      className={cn(
        "relative flex items-center bg-card rounded-xl overflow-hidden transition-all duration-300 shadow-soft",
        isFocused && "shadow-elevated ring-2 ring-primary/20"
      )}
    >
      <Search className="absolute left-4 w-5 h-5 text-muted-foreground" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        className="w-full pl-12 pr-12 py-3.5 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none font-medium"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-4 p-1 rounded-full hover:bg-muted transition-colors"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      )}
    </div>
  );
};
