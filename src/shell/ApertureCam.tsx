import { useOS } from '../os/store';

export function ApertureCam() {
  const { camActive, settings } = useOS();
  return (
    <div
      className="pointer-events-none fixed left-1/2 top-0 z-[9000] flex justify-center"
      style={{ transform: 'translateX(-50%)' }}
    >
      <div
        className="rounded-b-full overflow-hidden transition-all duration-700 ease-out"
        style={{ width: 84, height: camActive ? 30 : 0, opacity: camActive ? 1 : 0 }}
      >
        <div className="h-full w-full flex items-end justify-center bg-black">
          <div className="relative mb-1 flex items-center justify-center">
            <div
              className="rounded-full ring-pulse"
              style={{
                width: 16, height: 16,
                background: '#000',
                boxShadow: `0 0 0 2px ${settings.ringColor}, 0 0 0 3.5px rgba(255,255,255,.9)`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
