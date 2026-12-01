import { useEffect, useRef } from 'react';

type FilterSearch = {
    readonly defaultValue: string;
    read: () => string;
    change: (search: string) => void;
    cancel: () => void;
};

/**
 * Keeps the search box out of React state: the URL is the source of truth, the
 * input is uncontrolled, and typing debounces into one navigation.
 */
export function useFilterSearch(
    committed: string,
    submit: (search: string) => void,
): FilterSearch {
    const text = useRef(committed);
    const timer = useRef<number | null>(null);

    const cancel = (): void => {
        if (timer.current !== null) {
            window.clearTimeout(timer.current);
            timer.current = null;
        }
    };

    useEffect(() => cancel, []);

    const change = (search: string): void => {
        text.current = search;
        cancel();
        timer.current = window.setTimeout(() => {
            timer.current = null;
            submit(search);
        }, 350);
    };

    return {
        defaultValue: committed,
        read: () => text.current,
        change,
        cancel,
    };
}
