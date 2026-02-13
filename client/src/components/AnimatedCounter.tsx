import { useEffect, useRef, useState } from "react";

interface AnimatedCounterProps {
    end: number;
    duration?: number;
    className?: string;
    suffix?: string;
    prefix?: string;
}

export default function AnimatedCounter({
    end,
    duration = 1200,
    className = "",
    suffix = "",
    prefix = "",
}: AnimatedCounterProps) {
    const [value, setValue] = useState(0);
    const startTime = useRef<number | null>(null);
    const rafId = useRef<number>();

    useEffect(() => {
        startTime.current = null;

        function step(timestamp: number) {
            if (!startTime.current) startTime.current = timestamp;
            const elapsed = timestamp - startTime.current;
            const progress = Math.min(elapsed / duration, 1);
            // ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(eased * end));

            if (progress < 1) {
                rafId.current = requestAnimationFrame(step);
            }
        }

        rafId.current = requestAnimationFrame(step);
        return () => {
            if (rafId.current) cancelAnimationFrame(rafId.current);
        };
    }, [end, duration]);

    return (
        <span className={className}>
            {prefix}
            {value}
            {suffix}
        </span>
    );
}
