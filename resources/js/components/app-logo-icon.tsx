import type { SVGAttributes } from 'react';

export default function AppLogoIcon({ className }: SVGAttributes<SVGElement>) {
    return (
        <img src="/images/logo-mark.png" alt="Daftarin" className={className} />
    );
}
