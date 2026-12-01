import { GooeyToaster, type GooeyToasterProps } from 'goey-toast';

import { useAppearance } from '@/hooks/use-appearance';
import { useFlashToast } from '@/hooks/use-flash-toast';

/**
 * goey-toast memakai variabel `--gooey-*`; blok ini memetakannya ke token
 * shadcn agar toast mengikuti tema terang dan gelap (D-17).
 */
const themeBridge = `
:root {
    --gooey-fill: var(--popover);
    --gooey-title-default: var(--popover-foreground);
    --gooey-description: var(--muted-foreground);
    --gooey-border: var(--border);
    --gooey-border-width: 1px;
    --gooey-timestamp: var(--muted-foreground);
    --gooey-close-fg: var(--muted-foreground);
    --gooey-progress-track: var(--border);
}
`;

function Toaster(props: GooeyToasterProps) {
    const { appearance } = useAppearance();

    useFlashToast();

    return (
        <>
            <style>{themeBridge}</style>
            <GooeyToaster
                theme={appearance}
                position="bottom-right"
                sound={false}
                {...props}
            />
        </>
    );
}

export { Toaster };
