interface ProgressBarProps {
  progress: number;
  color?: string;
  height?: string;
  showLabel?: boolean;
}

export default function ProgressBar({ progress, color = 'bg-blue-500', height = 'h-2', showLabel = false }: ProgressBarProps) {
  const safeProgress = Math.min(100, Math.max(0, progress));
  
  return (
    <div className="w-full">
      <div className={`w-full bg-gray-100 rounded-full ${height} overflow-hidden`}>
        <div
          className={`${color} ${height} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${safeProgress}%` }}
        />
      </div>
      {showLabel && (
        <p className="text-sm text-gray-500 mt-1 text-right">{Math.round(safeProgress)}%</p>
      )}
    </div>
  );
}
