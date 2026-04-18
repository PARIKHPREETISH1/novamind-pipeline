import { Zap } from "lucide-react";

interface HeaderProps {
  title: string;
  description?: string;
}

export function Header({ title, description }: HeaderProps) {
  return (
    <header className="mb-8">
      <div className="flex items-center gap-2">
        <Zap className="h-5 w-5 text-purple-600" />
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      </div>
      {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
    </header>
  );
}
