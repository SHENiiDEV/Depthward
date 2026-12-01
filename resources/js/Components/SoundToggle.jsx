import { useEffect, useState } from 'react';
import { setSoundEnabled, soundEnabled } from '../sound';
import Icon from './Icon';

export default function SoundToggle() {
    const [on, setOn] = useState(false);
    useEffect(() => {
        setOn(soundEnabled());
        const f = (e) => setOn(e.detail);
        window.addEventListener('depthward:sound', f);
        return () => window.removeEventListener('depthward:sound', f);
    }, []);
    return (
        <button type="button" aria-pressed={on} aria-label={on ? 'Turn sound off' : 'Turn sound on'} title={on ? 'Sound on' : 'Sound off'}
            onClick={() => setSoundEnabled(!on)} className="min-h-9 min-w-9 rounded-lg text-base hover:bg-surface-2">
            <Icon name={on ? 'soundOn' : 'soundOff'} size={18} />
        </button>
    );
}
