import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import type { Camera } from '@shared/index';
import { getCameras } from '@/lib/services';
import { PageTitle } from '@/components/layout';
import { Modal, Panel } from '@/components/ui';
import { CameraPlayer, FeedControls } from '@/components/cctv/CameraPlayer';

export default function CctvPage() {
  const cameras = getCameras();
  const [playing, setPlaying] = useState(true);
  const [nightVision, setNightVision] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [enlarged, setEnlarged] = useState<Camera | null>(null);
  const player = { playing, nightVision, speed };
  const online = cameras.filter((c) => c.status === 'online').length;
  const controls = (
    <FeedControls
      {...player}
      onPlayToggle={() => setPlaying((v) => !v)}
      onNightToggle={() => setNightVision((v) => !v)}
      onSpeed={setSpeed}
      onSnapshot={() => toast.success('Demo snapshot captured')}
    />
  );
  function feed(camera: Camera, expand?: () => void) {
    return <CameraPlayer {...player} camera={camera} onEnlarge={expand} />;
  }
  return (
    <>
      <PageTitle
        title="CCTV Monitor"
        subtitle="Azhagan Murugan Temple · Simulated feeds"
        action={
          <>
            <Link className="action" to="/cctv/playback">
              Playback
            </Link>
            <Link className="action" to="/cctv/health">
              Camera Health
            </Link>
          </>
        }
      />
      <Panel
        className="camera-wall"
        title={
          <div className="flex items-center gap-3">
            <span className="live-chip">{playing ? '● LIVE' : 'PAUSED'}</span>
            <h2>
              {online} of {cameras.length} cameras online
            </h2>
          </div>
        }
        action={controls}
      >
        <div className="grid gap-4 lg:grid-cols-2">
          {cameras.map((camera) => (
            <article
              className="overflow-hidden rounded-xl border border-admin-border bg-white"
              key={camera.id}
            >
              {feed(camera, () => setEnlarged(camera))}
              <footer className="flex items-center justify-between gap-2 px-4 py-3">
                <button className="font-bold hover:underline" onClick={() => setEnlarged(camera)}>
                  {camera.label.slice(camera.id.length + 1)}
                </button>
                <span className="text-xs text-ink-mute">
                  {camera.type.toUpperCase()} · {camera.signalQuality}% signal
                </span>
              </footer>
            </article>
          ))}
        </div>
      </Panel>
      <Modal
        open={!!enlarged}
        title={enlarged?.label ?? ''}
        size="lg"
        onClose={() => setEnlarged(null)}
      >
        {enlarged && feed(enlarged)}
        <div className="mt-4 flex justify-center">{controls}</div>
      </Modal>
    </>
  );
}
