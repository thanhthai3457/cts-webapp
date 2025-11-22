import { LayoutGrid, LayoutList } from 'lucide-react'

export type ViewMode = 'tab' | 'vertical'

interface ViewToggleProps {
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
}

export const ViewToggle = ({ viewMode, onViewModeChange }: ViewToggleProps) => {
  return (
    <div className="flex gap-2 bg-gray-100 rounded-lg p-1">
      <button
        type="button"
        onClick={() => onViewModeChange('tab')}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all ${
          viewMode === 'tab'
            ? 'bg-white text-blue-600 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        <LayoutGrid size={18} />
        <span className="text-sm font-medium">Tab View</span>
      </button>
      <button
        type="button"
        onClick={() => onViewModeChange('vertical')}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all ${
          viewMode === 'vertical'
            ? 'bg-white text-blue-600 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        <LayoutList size={18} />
        <span className="text-sm font-medium">Vertical View</span>
      </button>
    </div>
  )
}
