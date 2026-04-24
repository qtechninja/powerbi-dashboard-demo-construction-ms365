import { FolderOpen } from 'lucide-react';

export default function EmptyState({ title = 'No items found', description = '', action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
        <FolderOpen className="w-8 h-8 text-gray-400" />
      </div>
      <div>
        <p className="text-base font-medium text-gray-900">{title}</p>
        {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
